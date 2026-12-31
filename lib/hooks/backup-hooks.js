// @flow

import type { RestoreBackupState } from '../types/backup-types.js';
import { useSelector } from '../utils/redux-utils.js';

// list of states for which user data is considered ready
const loggedInStates: $ReadOnlyArray<RestoreBackupState['status']> = [
  'no_backup',
  'user_keys_backup_started',
  'user_keys_backup_failed',
  'user_data_restore_completed',
  'user_data_backup_started',
  'user_data_backup_success',
  'user_data_backup_failed',
];

function useIsUserDataReady(): boolean {
  const restoreBackupState = useSelector(state => state.restoreBackupState);
  return (
    loggedInStates.includes(restoreBackupState.status) ||
    (restoreBackupState.status === 'user_keys_backup_success' &&
      restoreBackupState.payload?.source === 'upload')
  );
}

export { useIsUserDataReady };
