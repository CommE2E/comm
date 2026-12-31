// @flow

import { reduceRestoreBackupState } from './backup-reducer.js';
import { restoreUserDataStepActionTypes } from '../actions/backup-actions.js';
import { setClientDBStoreActionType } from '../actions/client-db-store-actions.js';

jest.mock('../utils/config.js');

const loadStore = {
  type: setClientDBStoreActionType,
  payload: {
    currentUserID: '1',
    drafts: [],
    messages: null,
    threadStore: null,
    messageStoreThreads: null,
    reports: null,
    users: null,
    keyserverInfos: null,
    communityInfos: null,
    threadHashes: null,
    syncedMetadata: {},
    auxUserInfos: null,
    threadActivityStore: null,
    entries: null,
    messageStoreLocalMessageInfos: null,
    dmOperations: null,
    holders: null,
    queuedDMOperations: null,
  },
};

it('finishes restore on populate_store success, not on a database load', () => {
  const loadingInfo = {
    fetchIndex: 0,
    trackMultipleRequests: false,
    customKeyName: null,
  };
  const copying = {
    status: 'user_data_restore_started',
    payload: { step: 'copy_content_from_backup_db' },
  } as const;
  expect(reduceRestoreBackupState(copying, loadStore)).toBe(copying);

  const copied = reduceRestoreBackupState(copying, {
    type: restoreUserDataStepActionTypes.success,
    loadingInfo,
  });
  expect(copied.status).toBe('user_data_restore_step_completed');

  const reading = reduceRestoreBackupState(copied, {
    type: restoreUserDataStepActionTypes.started,
    payload: { step: 'populate_store' },
    loadingInfo,
  });
  expect(reduceRestoreBackupState(reading, loadStore)).toBe(reading);

  const completed = reduceRestoreBackupState(reading, {
    type: restoreUserDataStepActionTypes.success,
    loadingInfo,
  });
  expect(completed).toEqual({
    status: 'user_data_restore_completed',
    payload: { peersNotified: false },
  });
});
