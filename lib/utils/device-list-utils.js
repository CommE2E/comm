// @flow

import { assertWithValidator } from './validation-utils.js';
import type { DeviceIDAndPlatformDetails } from '../selectors/user-selectors.js';
import type {
  RawDeviceList,
  SignedDeviceList,
  UsersRawDeviceLists,
  UsersSignedDeviceLists,
} from '../types/identity-service-types.js';
import {
  identityDeviceTypes,
  rawDeviceListValidator,
} from '../types/identity-service-types.js';
import type { SenderInfo } from '../types/tunnelbroker/peer-to-peer-message-types.js';

function isOwnAppDevice(
  peer: SenderInfo,
  userID: ?string,
  devices: $ReadOnlyArray<DeviceIDAndPlatformDetails>,
): boolean {
  return (
    peer.userID === userID &&
    devices.some(
      device =>
        device.deviceID === peer.deviceID &&
        !!device.platformDetails &&
        device.platformDetails.deviceType !== identityDeviceTypes.KEYSERVER,
    )
  );
}

function composeRawDeviceList(devices: $ReadOnlyArray<string>): RawDeviceList {
  return {
    devices,
    timestamp: Date.now(),
  };
}

function convertSignedDeviceListsToRawDeviceLists(
  signedDeviceLists: UsersSignedDeviceLists,
): UsersRawDeviceLists {
  let usersRawDeviceLists: UsersRawDeviceLists = {};
  for (const userID in signedDeviceLists) {
    usersRawDeviceLists = {
      ...usersRawDeviceLists,
      [userID]: rawDeviceListFromSignedList(signedDeviceLists[userID]),
    };
  }
  return usersRawDeviceLists;
}

function rawDeviceListFromSignedList(
  signedDeviceList: SignedDeviceList,
): RawDeviceList {
  return assertWithValidator(
    JSON.parse(signedDeviceList.rawDeviceList),
    rawDeviceListValidator,
  );
}

export {
  isOwnAppDevice,
  convertSignedDeviceListsToRawDeviceLists,
  rawDeviceListFromSignedList,
  composeRawDeviceList,
};
