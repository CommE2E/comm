// @flow

import type { DeviceIDAndPlatformDetails } from '../selectors/user-selectors.js';
import { identityDeviceTypes } from '../types/identity-service-types.js';
import {
  type IOSContactSharing,
  iosContactSharingValidator,
  type SyncedMetadata,
  syncedMetadataNames,
} from '../types/synced-metadata-types.js';
import type { SenderInfo } from '../types/tunnelbroker/peer-to-peer-message-types.js';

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

function isNewerIOSContactSharing(
  next: IOSContactSharing,
  current: IOSContactSharing,
): boolean {
  // Retries can arrive out of order. Resolve simultaneous changes to off.
  if (next.updatedAt === current.updatedAt) {
    return current.enabled && !next.enabled;
  }
  return next.updatedAt > current.updatedAt;
}

function isOwnContactSharingDevice(
  sender: SenderInfo,
  userID: ?string,
  devices: $ReadOnlyArray<DeviceIDAndPlatformDetails>,
): boolean {
  return (
    sender.userID === userID &&
    devices.some(
      device =>
        device.deviceID === sender.deviceID &&
        !!device.platformDetails &&
        device.platformDetails.deviceType !== identityDeviceTypes.KEYSERVER,
    )
  );
}

export {
  getIOSContactSharing,
  isNewerIOSContactSharing,
  isOwnContactSharingDevice,
};
