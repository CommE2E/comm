// @flow

import {
  type IOSContactSharing,
  iosContactSharingValidator,
  type SyncedMetadata,
  type SetSyncedMetadataEntryPayload,
  syncedMetadataNames,
} from '../types/synced-metadata-types.js';

function getIOSContactSharing(metadata: SyncedMetadata): IOSContactSharing {
  const value = metadata[syncedMetadataNames.SHARE_CONTACTS_WITH_IOS];
  if (value === undefined) {
    return { enabled: true, updatedAt: 0 };
  }
  try {
    const preference = JSON.parse(value);
    if (iosContactSharingValidator.is(preference)) {
      return preference;
    }
  } catch {
    // An unreadable preference is not consent to share.
  }
  return { enabled: false, updatedAt: 0 };
}

function getIOSContactSharingUpdate(
  metadata: SyncedMetadata,
  next: IOSContactSharing,
): ?SetSyncedMetadataEntryPayload {
  const current = getIOSContactSharing(metadata);
  // Retries can arrive out of order. Resolve simultaneous changes to off.
  if (
    next.updatedAt < current.updatedAt ||
    (next.updatedAt === current.updatedAt && (next.enabled || !current.enabled))
  ) {
    return null;
  }
  return {
    name: syncedMetadataNames.SHARE_CONTACTS_WITH_IOS,
    data: JSON.stringify(next),
  };
}

export { getIOSContactSharing, getIOSContactSharingUpdate };
