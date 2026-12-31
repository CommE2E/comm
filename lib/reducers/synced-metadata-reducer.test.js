// @flow

import { reduceSyncedMetadataStore } from './synced-metadata-reducer.js';
import { setSyncedMetadataEntryActionType } from '../actions/synced-metadata-actions.js';
import { syncedMetadataNames } from '../types/synced-metadata-types.js';

it('keeps delivery fields out of the metadata written to SQLite', () => {
  const entry = { name: syncedMetadataNames.STORE_VERSION, data: '10' };
  const result = reduceSyncedMetadataStore(
    { syncedMetadata: {} },
    {
      type: setSyncedMetadataEntryActionType,
      payload: { ...entry, outboundP2PMessages: [] },
    },
  );
  expect(result.syncedMetadataStoreOperations).toEqual([
    { type: 'replace_synced_metadata_entry', payload: entry },
  ]);
});
