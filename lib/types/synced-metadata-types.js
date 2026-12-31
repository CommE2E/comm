// @flow

import t, { type TInterface } from 'tcomb';

import type { OutboundP2PMessage } from './sqlite-types.js';
import { tShape } from '../utils/validation-utils.js';

export type SyncedMetadata = { +[name: string]: string };

export type SyncedMetadataStore = {
  +syncedMetadata: SyncedMetadata,
  +loaded?: boolean,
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
  SHARE_CONTACTS_WITH_IOS: 'share_contacts_with_ios',
});
export type SyncedMetadataName = $Values<typeof syncedMetadataNames>;

export type IOSContactSharing = {
  +enabled: boolean,
  +updatedAt: number,
};

export const iosContactSharingValidator: TInterface<IOSContactSharing> =
  tShape<IOSContactSharing>({
    enabled: t.Boolean,
    updatedAt: t.refinement(
      t.Number,
      time => Number.isSafeInteger(time) && time > 0,
    ),
  });

export type SetIOSContactSharingPayload = {
  +preference: IOSContactSharing,
  +outboundP2PMessages?: $ReadOnlyArray<OutboundP2PMessage>,
};

export type SetSyncedMetadataEntryPayload = {
  +name: SyncedMetadataName,
  +data: string,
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
