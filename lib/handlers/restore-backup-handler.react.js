// @flow

import * as React from 'react';

import { restorationNotifyPeersActionType } from '../actions/backup-actions.js';
import { useUserDataRestoreContext } from '../backup/user-data-restore-context.js';
import { useBroadcastDeviceListUpdates } from '../hooks/peer-list-hooks.js';
import { useDeviceKind } from '../hooks/primary-device-hooks.js';
import { usePersistedStateLoaded } from '../selectors/app-state-selectors.js';
import { getForeignPeerDeviceIDs } from '../selectors/user-selectors.js';
import { useTunnelbroker } from '../tunnelbroker/tunnelbroker-context.js';
import { ignorePromiseRejections } from '../utils/promises.js';
import { useSelector, useDispatch } from '../utils/redux-utils.js';

function RestoreBackupHandler(): React.Node {
  const persistedStateLoaded = usePersistedStateLoaded();
  const restoreBackupState = useSelector(state => state.restoreBackupState);
  const userID = useSelector(state => state.currentUserInfo?.id);
  const accessToken = useSelector(state => state.commServicesAccessToken);
  const { userDataRestore } = useUserDataRestoreContext();
  const deviceKind = useDeviceKind();

  const dispatch = useDispatch();
  const peerDevices = useSelector(getForeignPeerDeviceIDs);
  const broadcastDeviceListUpdates = useBroadcastDeviceListUpdates();
  const { socketState } = useTunnelbroker();

  // - Peer notify handler
  const shouldNotifyPeers =
    restoreBackupState.status === 'user_data_restore_completed' &&
    !restoreBackupState.payload.peersNotified;
  React.useEffect(() => {
    if (
      !shouldNotifyPeers ||
      !persistedStateLoaded ||
      !socketState.isAuthorized ||
      deviceKind === 'unknown'
    ) {
      return;
    }

    void (async () => {
      // only primary device should broadcast device list update
      if (deviceKind === 'primary') {
        await broadcastDeviceListUpdates(peerDevices);
      }

      // dispatch success to stop re-triggering this effect
      dispatch({ type: restorationNotifyPeersActionType });
    })();
  }, [
    broadcastDeviceListUpdates,
    deviceKind,
    dispatch,
    peerDevices,
    persistedStateLoaded,
    shouldNotifyPeers,
    socketState.isAuthorized,
  ]);

  // - Restoration retry handler
  const shouldResumeRestore =
    restoreBackupState.status === 'user_data_restore_step_completed' ||
    restoreBackupState.status === 'user_data_restore_failed' ||
    (restoreBackupState.status === 'user_data_restore_started' &&
      restoreBackupState.payload.step === 'populate_store');

  // We want this handler to be executed only once
  const restoreExecuted = React.useRef(false);
  React.useEffect(() => {
    if (
      !persistedStateLoaded ||
      !shouldResumeRestore ||
      restoreExecuted.current ||
      !userID ||
      !accessToken ||
      deviceKind === 'unknown'
    ) {
      return;
    }

    ignorePromiseRejections(
      userDataRestore(deviceKind === 'primary', userID, accessToken),
    );
    restoreExecuted.current = true;
  }, [
    accessToken,
    deviceKind,
    persistedStateLoaded,
    shouldResumeRestore,
    userDataRestore,
    userID,
  ]);

  return null;
}

export { RestoreBackupHandler };
