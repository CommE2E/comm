// @flow

import { reduceSyncedMetadataStore } from './synced-metadata-reducer.js';
import {
  markBackupAsRestoredActionType,
  restoreUserDataStepActionTypes,
} from '../actions/backup-actions.js';
import { setClientDBStoreActionType } from '../actions/client-db-store-actions.js';
import { setIOSContactSharingActionType } from '../actions/synced-metadata-actions.js';
import { identityRegisterActionTypes } from '../actions/user-actions.js';
import {
  getIOSContactSharing,
  isOwnContactSharingDevice,
} from '../shared/ios-contact-sharing.js';
import { identityDeviceTypes } from '../types/identity-service-types.js';
import {
  type SyncedMetadataStore,
  syncedMetadataNames,
} from '../types/synced-metadata-types.js';
import { userActionP2PMessageValidator } from '../types/tunnelbroker/user-actions-peer-to-peer-message-types.js';

jest.mock('../utils/config.js');

const loadingInfo = {
  fetchIndex: 0,
  trackMultipleRequests: false,
  customKeyName: undefined,
};
const empty = { syncedMetadata: {} };
const key = syncedMetadataNames.SHARE_CONTACTS_WITH_IOS;

function update(
  state: SyncedMetadataStore,
  enabled: boolean,
  updatedAt: number,
) {
  return reduceSyncedMetadataStore(state, {
    type: setIOSContactSharingActionType,
    payload: { preference: { enabled, updatedAt } },
  });
}

describe('Share Contacts with iOS', () => {
  it('defaults on for a new account without writing a default to SQLite', () => {
    const result = reduceSyncedMetadataStore(empty, {
      type: identityRegisterActionTypes.success,
      payload: { userID: '1', username: 'alice', accessToken: 'token' },
      loadingInfo,
    });
    expect(result.syncedMetadataStore.loaded).toBe(true);
    expect(result.syncedMetadataStoreOperations).toEqual([]);
    expect(
      getIOSContactSharing(result.syncedMetadataStore.syncedMetadata).enabled,
    ).toBe(true);
  });

  it('waits for SQLite on restore and preserves an opt-out', () => {
    const { syncedMetadataStoreOperations: ops } = update(empty, false, 10);
    expect(ops).toEqual([
      {
        type: 'replace_synced_metadata_entry',
        payload: {
          name: key,
          data: JSON.stringify({ enabled: false, updatedAt: 10 }),
        },
      },
    ]);
    const restoring = reduceSyncedMetadataStore(
      { ...empty, loaded: true },
      {
        type: restoreUserDataStepActionTypes.started,
        payload: { step: 'copy_content_from_backup_db' },
        loadingInfo,
      },
    );
    expect(restoring.syncedMetadataStore.loaded).toBe(false);
    const restored = reduceSyncedMetadataStore(restoring.syncedMetadataStore, {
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
        syncedMetadata: {
          [key]: JSON.stringify({ enabled: false, updatedAt: 10 }),
        },
        auxUserInfos: null,
        threadActivityStore: null,
        entries: null,
        messageStoreLocalMessageInfos: null,
        dmOperations: null,
        holders: null,
        queuedDMOperations: null,
      },
    });
    const { loaded, syncedMetadata } = restored.syncedMetadataStore;
    expect(loaded).toBe(true);
    expect(getIOSContactSharing(syncedMetadata).enabled).toBe(false);
    expect(restored.syncedMetadataStoreOperations).toEqual([]);
  });

  it('allows queued updates after the user skips a failed restore', () => {
    const { syncedMetadataStore } = reduceSyncedMetadataStore(empty, {
      type: markBackupAsRestoredActionType,
    });
    expect(syncedMetadataStore.loaded).toBe(true);
    const result = update(syncedMetadataStore, false, 10);
    expect(result.syncedMetadataStoreOperations).toHaveLength(1);
  });

  it('ignores stale retries, prefers off on ties and allows a later opt-in', () => {
    const on = update(empty, true, 10).syncedMetadataStore;
    const off = update(on, false, 10).syncedMetadataStore;
    expect(getIOSContactSharing(off.syncedMetadata).enabled).toBe(false);
    expect(update(off, true, 9).syncedMetadataStoreOperations).toEqual([]);
    expect(update(off, true, 10).syncedMetadataStoreOperations).toEqual([]);
    expect(update(off, false, 10).syncedMetadataStoreOperations).toEqual([]);
    const newer = update(off, true, 11).syncedMetadataStore;
    expect(getIOSContactSharing(newer.syncedMetadata).enabled).toBe(true);
  });

  it('fails closed on malformed storage and rejects invalid messages', () => {
    for (const value of ['{', 'true', '{"enabled":true}']) {
      expect(getIOSContactSharing({ [key]: value }).enabled).toBe(false);
    }
    const message = {
      type: 'SET_IOS_CONTACT_SHARING',
      preference: { enabled: false, updatedAt: 10 },
    };
    expect(userActionP2PMessageValidator.is(message)).toBe(true);
    expect(
      userActionP2PMessageValidator.is({
        ...message,
        preference: { enabled: 'false', updatedAt: 10 },
      }),
    ).toBe(false);
    expect(
      userActionP2PMessageValidator.is({
        ...message,
        preference: { enabled: true, updatedAt: -1 },
      }),
    ).toBe(false);
  });

  it('accepts only devices belonging to the account, excluding keyservers', () => {
    const devices = [
      {
        deviceID: 'phone',
        platformDetails: {
          deviceType: identityDeviceTypes.IOS,
          codeVersion: 1,
        },
      },
      {
        deviceID: 'server',
        platformDetails: {
          deviceType: identityDeviceTypes.KEYSERVER,
          codeVersion: 1,
        },
      },
    ];
    const sender = { userID: '1', deviceID: 'phone' };
    expect(isOwnContactSharingDevice(sender, '1', devices)).toBe(true);
    expect(isOwnContactSharingDevice(sender, '2', devices)).toBe(false);
    expect(isOwnContactSharingDevice(sender, '1', [])).toBe(false);
    expect(
      isOwnContactSharingDevice(sender, '1', [
        { deviceID: 'phone', platformDetails: null },
      ]),
    ).toBe(false);
    expect(
      isOwnContactSharingDevice(
        { ...sender, deviceID: 'server' },
        '1',
        devices,
      ),
    ).toBe(false);
  });
});
