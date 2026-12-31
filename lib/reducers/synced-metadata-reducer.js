// @flow

import {
  markBackupAsRestoredActionType,
  restoreUserDataStepActionTypes,
} from '../actions/backup-actions.js';
import { setClientDBStoreActionType } from '../actions/client-db-store-actions.js';
import {
  setIOSContactSharingActionType,
  setSyncedMetadataEntryActionType,
  setSyncedMetadataEntriesActionType,
  clearSyncedMetadataEntryActionType,
} from '../actions/synced-metadata-actions.js';
import { identityRegisterActionTypes } from '../actions/user-actions.js';
import {
  createReplaceSyncedMetadataOperation,
  syncedMetadataStoreOpsHandlers,
  type SyncedMetadataStoreOperation,
  type ReplaceSyncedMetadataEntryOperation,
  type RemoveSyncedMetadataOperation,
} from '../ops/synced-metadata-store-ops.js';
import {
  getIOSContactSharing,
  isNewerIOSContactSharing,
} from '../shared/ios-contact-sharing.js';
import type { BaseAction } from '../types/redux-types.js';
import {
  type SyncedMetadataStore,
  syncedMetadataNames,
} from '../types/synced-metadata-types.js';

const { processStoreOperations: processStoreOps } =
  syncedMetadataStoreOpsHandlers;

function reduceSyncedMetadataStore(
  state: SyncedMetadataStore,
  action: BaseAction,
): {
  +syncedMetadataStore: SyncedMetadataStore,
  +syncedMetadataStoreOperations: $ReadOnlyArray<SyncedMetadataStoreOperation>,
} {
  if (action.type === setIOSContactSharingActionType) {
    const { preference } = action.payload;
    const current = getIOSContactSharing(state.syncedMetadata);
    if (!isNewerIOSContactSharing(preference, current)) {
      return {
        syncedMetadataStore: state,
        syncedMetadataStoreOperations: [],
      };
    }
    const operation = createReplaceSyncedMetadataOperation(
      syncedMetadataNames.SHARE_CONTACTS_WITH_IOS,
      JSON.stringify(preference),
    );
    return {
      syncedMetadataStore: processStoreOps(state, [operation]),
      syncedMetadataStoreOperations: [operation],
    };
  } else if (
    action.type === identityRegisterActionTypes.success ||
    action.type === markBackupAsRestoredActionType ||
    action.type === restoreUserDataStepActionTypes.started
  ) {
    // Wait for SQLite rows after restoring. New accounts and users who
    // explicitly skip a failed restore have no more rows to wait for.
    return {
      syncedMetadataStore: {
        ...state,
        loaded: action.type !== restoreUserDataStepActionTypes.started,
      },
      syncedMetadataStoreOperations: [],
    };
  } else if (action.type === setSyncedMetadataEntryActionType) {
    const replaceOperation: ReplaceSyncedMetadataEntryOperation = {
      type: 'replace_synced_metadata_entry',
      payload: action.payload,
    };

    return {
      syncedMetadataStore: processStoreOps(state, [replaceOperation]),
      syncedMetadataStoreOperations: [replaceOperation],
    };
  } else if (action.type === setSyncedMetadataEntriesActionType) {
    const replaceOperations: Array<ReplaceSyncedMetadataEntryOperation> =
      action.payload.entries.map(entry => ({
        type: 'replace_synced_metadata_entry',
        payload: entry,
      }));

    return {
      syncedMetadataStore: processStoreOps(state, replaceOperations),
      syncedMetadataStoreOperations: replaceOperations,
    };
  } else if (action.type === clearSyncedMetadataEntryActionType) {
    const removeOperation: RemoveSyncedMetadataOperation = {
      type: 'remove_synced_metadata',
      payload: {
        names: [action.payload.name],
      },
    };

    return {
      syncedMetadataStore: processStoreOps(state, [removeOperation]),
      syncedMetadataStoreOperations: [removeOperation],
    };
  } else if (action.type === setClientDBStoreActionType) {
    const newSyncedMetadata = action.payload.syncedMetadata;

    if (!newSyncedMetadata) {
      return {
        syncedMetadataStore: state,
        syncedMetadataStoreOperations: [],
      };
    }

    const newSyncedMetadataStore: SyncedMetadataStore = {
      ...state,
      loaded: true,
      syncedMetadata: newSyncedMetadata,
    };

    return {
      syncedMetadataStore: newSyncedMetadataStore,
      syncedMetadataStoreOperations: [],
    };
  }

  return {
    syncedMetadataStore: state,
    syncedMetadataStoreOperations: [],
  };
}

export { reduceSyncedMetadataStore };
