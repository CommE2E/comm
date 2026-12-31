// @flow

import invariant from 'invariant';
import * as React from 'react';

import { runRestoredBackupMigrations } from './restored-migrations.js';
import {
  getStoreAndDatabaseVersions,
  generateAuxUserOpsToUpdatePeers,
  type StoreAndDatabaseVersions,
} from './use-user-data-utils.js';
import { restoreUserDataStepActionTypes } from '../actions/backup-actions.js';
import { setClientDBStoreActionType } from '../actions/client-db-store-actions.js';
import { generateOpsToEstablishHoldersOnDevice } from '../actions/holder-actions.js';
import { logTypes, useDebugLogs } from '../components/debug-logs-context.js';
import { IdentityClientContext } from '../shared/identity-client-context.js';
import { useIsCurrentUserStaff } from '../shared/staff-utils.js';
import { restoreUserDataStepsOrder } from '../types/backup-types.js';
import { databaseIdentifier } from '../types/database-identifier-types.js';
import type { QRAuthBackupData } from '../types/tunnelbroker/qr-code-auth-message-types.js';
import { getConfig } from '../utils/config.js';
import { isDev } from '../utils/dev-utils.js';
import { BackupIsNewerError } from '../utils/errors.js';
import { withAuthMetadataOverride } from '../utils/identity-service.js';
import { useDispatchActionPromise } from '../utils/redux-promise-utils.js';
import { useDispatch, useSelector } from '../utils/redux-utils.js';

type UserDataRestoreContextType = {
  +userDataRestore: (
    isPrimary: boolean,
    userID: string,
    accessToken: string,
    backupData: ?QRAuthBackupData,
  ) => Promise<void>,
  +isRestoring: boolean,
};

const UserDataRestoreContext: React.Context<?UserDataRestoreContextType> =
  React.createContext<?UserDataRestoreContextType>(null);

type Props = {
  +children: React.Node,
};

function UserDataRestoreProvider(props: Props): React.Node {
  const { children } = props;
  const restorePromiseRef = React.useRef<?Promise<void>>(null);
  const dispatch = useDispatch();
  const dispatchActionPromise = useDispatchActionPromise();
  const { addLog } = useDebugLogs();
  const restoreBackupState = useSelector(state => state.restoreBackupState);
  const identityContext = React.useContext(IdentityClientContext);
  const isCurrentUserStaff = useIsCurrentUserStaff();
  invariant(identityContext, 'Identity client context not set');

  const executeRestoreUserData = React.useCallback(
    async (
      isPrimary: boolean,
      userID: string,
      accessToken: string,
      backupData: ?QRAuthBackupData,
    ) => {
      const { sqliteAPI } = getConfig();

      const stepTimings: Array<{ step: string, duration: number }> = [];

      const measureStepTime = async <T>(
        stepName: string,
        stepPromise: Promise<T>,
      ): Promise<T> => {
        const startTime = performance.now();
        const result = await stepPromise;
        const endTime = performance.now();
        const duration = endTime - startTime;
        stepTimings.push({ step: stepName, duration });
        return result;
      };

      // Determine starting step based on current state
      let startStepIndex = 0;

      if (restoreBackupState.status === 'user_data_restore_step_completed') {
        const completedStepIndex = restoreUserDataStepsOrder.indexOf(
          restoreBackupState.payload.step,
        );
        startStepIndex = completedStepIndex + 1;
      } else if (
        restoreBackupState.status === 'user_data_restore_started' ||
        restoreBackupState.status === 'user_data_restore_failed'
      ) {
        startStepIndex = restoreUserDataStepsOrder.indexOf(
          restoreBackupState.payload.step,
        );
      } else {
        // for any other state, start from scratch
        startStepIndex = 0;
      }

      // if all steps from last restore succeeded, start from scratch
      if (startStepIndex > restoreUserDataStepsOrder.length - 1) {
        startStepIndex = 0;
      }

      invariant(startStepIndex >= 0, 'invalid UserData restore step');

      // 1. Download database and apply all logs
      if (startStepIndex === 0) {
        invariant(
          backupData,
          'backupData should exist when starting from scratch',
        );
        const restoreUserDataPromise = sqliteAPI.restoreUserData(
          backupData,
          userID,
          accessToken,
        );
        void dispatchActionPromise(
          restoreUserDataStepActionTypes,
          restoreUserDataPromise,
          undefined,
          { step: 'restore_database' },
        );
        await measureStepTime('restore_database', restoreUserDataPromise);
      }

      // 2. Check database versions and migrate if needed
      let storeAndDatabaseVersions: ?StoreAndDatabaseVersions = null;
      if (startStepIndex <= 1) {
        const migrateBackupSchemaPromise = (async () => {
          storeAndDatabaseVersions = await getStoreAndDatabaseVersions(addLog);
          const {
            mainDatabaseVersion,
            restoredDatabaseVersion,
            restoredStoreVersion,
          } = storeAndDatabaseVersions;

          if (mainDatabaseVersion === restoredDatabaseVersion) {
            addLog(
              'User Data Restore',
              `Main and restored database versions are equal: ` +
                `${mainDatabaseVersion}, skipping schema migrations.`,
              new Set([logTypes.BACKUP]),
            );
          } else if (mainDatabaseVersion > restoredDatabaseVersion) {
            addLog(
              'User Data Restore',
              `Main database version (${mainDatabaseVersion}) is higher ` +
                `than restored database version (${restoredDatabaseVersion}), ` +
                `migrating schema.`,
              new Set([logTypes.BACKUP]),
            );
            await sqliteAPI.migrateBackupSchema();
          } else if (mainDatabaseVersion < restoredDatabaseVersion) {
            addLog(
              'User Data Restore',
              `Main database version (${mainDatabaseVersion}) is lower ` +
                `than restored database version (${restoredDatabaseVersion}), ` +
                ` aborting.`,
              new Set([logTypes.BACKUP, logTypes.ERROR]),
            );
            throw new BackupIsNewerError(
              'backup_is_newer',
              restoredDatabaseVersion,
              restoredStoreVersion,
            );
          }
        })();
        void dispatchActionPromise(
          restoreUserDataStepActionTypes,
          migrateBackupSchemaPromise,
          undefined,
          { step: 'migrate_backup_schema' },
        );
        await measureStepTime(
          'migrate_backup_schema',
          migrateBackupSchemaPromise,
        );
      }

      // 3. Check store versions and migrate if needed
      if (startStepIndex <= 2) {
        const runRestoredMigrationsPromise = (async () => {
          if (!storeAndDatabaseVersions) {
            // There is a chance of restarting this process from this
            // condition, in that case versions might be missing
            storeAndDatabaseVersions =
              await getStoreAndDatabaseVersions(addLog);
          }
          const {
            mainStoreVersion,
            restoredStoreVersion,
            restoredDatabaseVersion,
          } = storeAndDatabaseVersions;
          if (mainStoreVersion === restoredStoreVersion) {
            addLog(
              'User Data Restore',
              `Main and restored store versions are equal: ${mainStoreVersion}, ` +
                `skipping data migrations`,
              new Set([logTypes.BACKUP]),
            );
          } else if (mainStoreVersion > restoredStoreVersion) {
            addLog(
              'User Data Restore',
              `Main store version (${mainStoreVersion}) is higher than ` +
                `restored store version (${restoredStoreVersion}), migrating data`,
              new Set([logTypes.BACKUP]),
            );
            await runRestoredBackupMigrations(restoredDatabaseVersion);
          } else if (mainStoreVersion < restoredStoreVersion) {
            addLog(
              'User Data Restore',
              `Main store version (${mainStoreVersion}) is lower than ` +
                `restored store version (${restoredStoreVersion}), aborting`,
              new Set([logTypes.BACKUP, logTypes.ERROR]),
            );
            throw new BackupIsNewerError(
              'backup_is_newer',
              restoredDatabaseVersion,
              restoredStoreVersion,
            );
          }
        })();
        void dispatchActionPromise(
          restoreUserDataStepActionTypes,
          runRestoredMigrationsPromise,
          undefined,
          { step: 'run_restored_backup_migrations' },
        );
        await measureStepTime(
          'run_restored_backup_migrations',
          runRestoredMigrationsPromise,
        );
      }

      // 4. Assign holders for the new device
      if (startStepIndex <= 3) {
        const assignHoldersPromise = (async () => {
          const holders = await sqliteAPI.getHolders(
            databaseIdentifier.RESTORED,
          );
          const holderStoreOperations =
            await generateOpsToEstablishHoldersOnDevice(holders);
          await sqliteAPI.processDBStoreOperations(
            {
              holderStoreOperations,
            },
            databaseIdentifier.RESTORED,
          );
        })();
        void dispatchActionPromise(
          restoreUserDataStepActionTypes,
          assignHoldersPromise,
          undefined,
          { step: 'assign_new_holders' },
        );
        await measureStepTime('assign_new_holders', assignHoldersPromise);
      }

      // 5. Remove local message infos
      if (startStepIndex <= 4) {
        const removeLocalMessageInfosPromise =
          sqliteAPI.removeLocalMessageInfos(
            isPrimary,
            databaseIdentifier.RESTORED,
          );
        void dispatchActionPromise(
          restoreUserDataStepActionTypes,
          removeLocalMessageInfosPromise,
          undefined,
          { step: 'remove_local_message_infos' },
        );
        await measureStepTime(
          'remove_local_message_infos',
          removeLocalMessageInfosPromise,
        );
      }

      // 6. Update peer device lists
      if (startStepIndex <= 5) {
        // we have to use override because AuthMetadata might not yet be
        // populated to the Identity context component
        const updatePeersPromise = withAuthMetadataOverride(
          identityContext,
          {
            userID,
            accessToken,
          },
          async () => {
            const peerUserIDs = await sqliteAPI.getAuxUserIDs(
              databaseIdentifier.RESTORED,
            );
            const auxUserStoreOperations =
              await generateAuxUserOpsToUpdatePeers(
                peerUserIDs,
                identityContext.identityClient,
              );
            await sqliteAPI.processDBStoreOperations(
              { auxUserStoreOperations },
              databaseIdentifier.RESTORED,
            );
          },
        );
        void dispatchActionPromise(
          restoreUserDataStepActionTypes,
          updatePeersPromise,
          undefined,
          { step: 'update_peers' },
        );
        await measureStepTime('update_peers', updatePeersPromise);
      }

      // 7. Copy content to main database
      if (startStepIndex <= 6) {
        const copyContentPromise = sqliteAPI.copyContentFromBackupDatabase();
        void dispatchActionPromise(
          restoreUserDataStepActionTypes,
          copyContentPromise,
          undefined,
          { step: 'copy_content_from_backup_db' },
        );
        await measureStepTime(
          'copy_content_from_backup_db',
          copyContentPromise,
        );
      }

      // 8. Retry this read independently: the copy consumes the backup DB.
      const populateStorePromise = (async () => {
        const clientDBStore = await sqliteAPI.getClientDBStore(
          databaseIdentifier.MAIN,
          userID,
        );
        dispatch({
          type: setClientDBStoreActionType,
          payload: clientDBStore,
        });
      })();
      void dispatchActionPromise(
        restoreUserDataStepActionTypes,
        populateStorePromise,
        undefined,
        { step: 'populate_store' },
      );
      await measureStepTime('populate_store', populateStorePromise);

      if ((isCurrentUserStaff || isDev) && stepTimings.length > 0) {
        const totalTime = stepTimings.reduce(
          (sum, timing) => sum + timing.duration,
          0,
        );
        const timingDetails = stepTimings
          .map(
            ({ step, duration }) => `${step}: ${(duration / 1000).toFixed(2)}s`,
          )
          .join('\n');

        getConfig().showAlert(
          'Restore Timing Summary:',
          `${timingDetails}\n\nTotal: ${(totalTime / 1000).toFixed(2)}s`,
        );
      }
    },
    [
      addLog,
      dispatch,
      dispatchActionPromise,
      identityContext,
      isCurrentUserStaff,
      restoreBackupState,
    ],
  );

  const userDataRestore = React.useCallback(
    async (
      isPrimary: boolean,
      userID: string,
      accessToken: string,
      backupData: ?QRAuthBackupData,
    ): Promise<void> => {
      if (restorePromiseRef.current) {
        return restorePromiseRef.current;
      }

      const promise = (async () => {
        try {
          await executeRestoreUserData(
            isPrimary,
            userID,
            accessToken,
            backupData,
          );
        } finally {
          restorePromiseRef.current = null;
        }
      })();

      restorePromiseRef.current = promise;
      return promise;
    },
    [executeRestoreUserData],
  );

  const contextValue: UserDataRestoreContextType = React.useMemo(
    () => ({
      userDataRestore,
      isRestoring: restorePromiseRef.current !== null,
    }),
    [userDataRestore],
  );

  return (
    <UserDataRestoreContext.Provider value={contextValue}>
      {children}
    </UserDataRestoreContext.Provider>
  );
}

function useUserDataRestoreContext(): UserDataRestoreContextType {
  const userDataRestoreContext = React.useContext(UserDataRestoreContext);
  invariant(userDataRestoreContext, 'userDataRestoreContext should be set');
  return userDataRestoreContext;
}

export { UserDataRestoreProvider, useUserDataRestoreContext };
