// @flow

import { useStore } from 'react-redux';

import { useActionsQueue } from './actions-queue.js';
import { useIsUserDataReady } from './backup-hooks.js';
import { useDeviceKind } from './primary-device-hooks.js';
import { setSyncedMetadataEntryActionType } from '../actions/synced-metadata-actions.js';
import { usePersistedStateLoaded } from '../selectors/app-state-selectors.js';
import { getOwnPeerDevices, isLoggedIn } from '../selectors/user-selectors.js';
import { useConfirmPeerToPeerMessage } from '../tunnelbroker/use-confirm-peer-to-peer-message.js';
import type { AppState } from '../types/redux-types.js';
import type {
  SetSyncedMetadataEntryPayload,
  SyncedMetadata,
} from '../types/synced-metadata-types.js';
import type { SenderInfo } from '../types/tunnelbroker/peer-to-peer-message-types.js';
import { isOwnAppDevice } from '../utils/device-list-utils.js';
import { useDispatch, useSelector } from '../utils/redux-utils.js';

function useSyncedMetadataReady(): boolean {
  const loggedIn = useSelector(isLoggedIn);
  const loaded = usePersistedStateLoaded();
  const ready = useIsUserDataReady();
  const deviceKind = useDeviceKind();
  const noBackup = useSelector(
    state => state.restoreBackupState.status === 'no_backup',
  );
  // A secondary can still be waiting for BACKUP_DATA after QR login.
  return loggedIn && loaded && ready && (!noBackup || deviceKind === 'primary');
}

type MetadataUpdate = {
  +senderInfo: SenderInfo,
  +messageID: string,
  +getEntry: (metadata: SyncedMetadata) => ?SetSyncedMetadataEntryPayload,
};

// Do not block the inbound queue: it also carries BACKUP_DATA and device lists.
function useSyncedMetadataUpdates(): ($ReadOnlyArray<MetadataUpdate>) => void {
  const ready = useSyncedMetadataReady();
  const devices = useSelector(getOwnPeerDevices);
  const store = useStore<{ +getState: () => AppState }>();
  const dispatch = useDispatch();
  const confirm = useConfirmPeerToPeerMessage();
  const { enqueue } = useActionsQueue<MetadataUpdate>(
    async ({ senderInfo, messageID, getEntry }) => {
      const state = store.getState();
      const dispatchMetadata = {
        senderDeviceID: senderInfo.deviceID,
        messageID,
      };
      if (
        isOwnAppDevice(
          senderInfo,
          state.currentUserInfo?.id,
          getOwnPeerDevices(state),
        )
      ) {
        const entry = getEntry(state.syncedMetadataStore.syncedMetadata);
        if (entry) {
          dispatch({
            type: setSyncedMetadataEntryActionType,
            payload: { name: entry.name, data: entry.data },
            dispatchMetadata,
          });
          return;
        }
      }
      await confirm(dispatchMetadata);
    },
    ready && devices.length > 0,
  );
  return enqueue;
}

export { useSyncedMetadataReady, useSyncedMetadataUpdates };
