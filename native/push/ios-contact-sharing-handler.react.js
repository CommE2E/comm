// @flow

import * as React from 'react';
import { Alert } from 'react-native';

import { useIsUserDataReady } from 'lib/hooks/backup-hooks.js';
import { isLoggedIn } from 'lib/selectors/user-selectors.js';
import { getIOSContactSharing } from 'lib/shared/ios-contact-sharing.js';
import { useSelector } from 'lib/utils/redux-utils.js';

import { CommIOSNotifications } from './ios.js';

function useIOSContactSharing(): boolean | null {
  const loggedIn = useSelector(isLoggedIn);
  const ready = useIsUserDataReady();
  const loaded = useSelector(state => state.syncedMetadataStore.loaded);
  const forced = useSelector(
    state =>
      state.restoreBackupState.status === 'user_data_restore_completed' &&
      state.restoreBackupState.payload.forced,
  );
  const metadata = useSelector(
    state => state.syncedMetadataStore.syncedMetadata,
  );
  if (!loggedIn || !ready || !loaded) {
    return null;
  }
  // Continuing after a failed restore isn't a fresh account.
  const { enabled, updatedAt } = getIOSContactSharing(metadata);
  return enabled && (!forced || updatedAt > 0);
}

function IOSContactSharingHandler(): React.Node {
  const enabled = useIOSContactSharing();
  const userID = useSelector(state => state.currentUserInfo?.id);
  const [attempt, setAttempt] = React.useState(0);

  React.useEffect(() => {
    if (!userID || enabled === null) {
      return undefined;
    }
    let cancelled = false;
    void (async () => {
      try {
        await CommIOSNotifications.setShareContactsWithIOS(userID, enabled);
      } catch (error) {
        if (cancelled) {
          return;
        }
        const actions = [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Retry', onPress: () => setAttempt(count => count + 1) },
        ];
        if (error.code === 'delete_interactions_failed') {
          Alert.alert(
            'Could not remove previous suggestions',
            'Sharing is off, but iOS could not remove earlier interactions.',
            actions,
          );
        } else {
          Alert.alert(
            'Could not update contact sharing on this device',
            'Retry to apply your account preference to this device.',
            actions,
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [attempt, enabled, userID]);
  return null;
}

export { IOSContactSharingHandler, useIOSContactSharing };
