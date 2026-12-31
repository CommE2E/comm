// @flow

import { reduceRestoreBackupState } from './backup-reducer.js';
import { restoreUserDataStepActionTypes } from '../actions/backup-actions.js';

jest.mock('../utils/config.js');

const loadingInfo = {
  fetchIndex: 0,
  trackMultipleRequests: false,
  customKeyName: null,
};

it('waits for Redux hydration and retries it without copying the backup again', () => {
  const copied = reduceRestoreBackupState(
    {
      status: 'user_data_restore_started',
      payload: { step: 'copy_content_from_backup_db' },
    },
    { type: restoreUserDataStepActionTypes.success, loadingInfo },
  );
  expect(copied.status).toBe('user_data_restore_step_completed');

  const hydrate = {
    type: restoreUserDataStepActionTypes.started,
    payload: { step: 'populate_store' as const },
    loadingInfo,
  };
  const pending = reduceRestoreBackupState(copied, hydrate);
  expect(pending.status).toBe('user_data_restore_started');
  const failed = reduceRestoreBackupState(pending, {
    type: restoreUserDataStepActionTypes.failed,
    error: true,
    payload: new Error('Failed to read the main database'),
    loadingInfo,
  });
  expect(failed).toMatchObject({
    status: 'user_data_restore_failed',
    payload: { step: 'populate_store' },
  });
  const retry = reduceRestoreBackupState(failed, hydrate);
  const completed = reduceRestoreBackupState(retry, {
    type: restoreUserDataStepActionTypes.success,
    loadingInfo,
  });
  expect(completed).toEqual({
    status: 'user_data_restore_completed',
    payload: { peersNotified: false },
  });
});
