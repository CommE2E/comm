// @flow

import type { OutboundP2PMessage } from './sqlite-types.js';

export type SyncedMetadata = { +[name: string]: string };

export type SyncedMetadataStore = {
  +syncedMetadata: SyncedMetadata,
};

const syncedMetadataNames = Object.freeze({
  CURRENT_USER_FID: 'current_user_fid',
  CURRENT_USER_SUPPORTS_DCS: 'current_user_supports_dcs',
  FARCASTER_DCS_LOADED: 'farcaster_dcs_loaded',
  FARCASTER_DCS_SYNC_CANCELED: 'farcaster_dcs_sync_canceled',
  STORE_VERSION: 'store_version',
  GLOBAL_THEME_INFO: 'global_theme_info',
  ALERT_STORE: 'alert_store',
  CURRENT_USER_INFO: 'current_user_info',
});
export type SyncedMetadataName = $Values<typeof syncedMetadataNames>;

export type SetSyncedMetadataEntryPayload = {
  +name: SyncedMetadataName,
  +data: string,
  +outboundP2PMessages?: $ReadOnlyArray<OutboundP2PMessage>,
};

export type SetSyncedMetadataEntriesPayload = {
  +entries: $ReadOnlyArray<{
    +name: SyncedMetadataName,
    +data: string,
  }>,
};

export type ClearSyncedMetadataEntryPayload = {
  +name: SyncedMetadataName,
};

export { syncedMetadataNames };
