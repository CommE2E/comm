// @flow

import invariant from 'invariant';

import { values } from '../utils/objects.js';

const deviceTypesObj = Object.freeze({
  ios: 'ios',
  android: 'android',
});
export type DeviceType = $Values<typeof deviceTypesObj>;
type DesktopPlatform = 'windows' | 'macos';
type WebPlatform = 'web' | DesktopPlatform;
export type Platform = DeviceType | WebPlatform;

export const deviceTypes: $ReadOnlyArray<DeviceType> = values(deviceTypesObj);

export function isDeviceType(platform: ?string): platform is DeviceType {
  return platform === 'ios' || platform === 'android';
}

export function assertDeviceType(deviceType: ?string): DeviceType {
  invariant(isDeviceType(deviceType), 'string is not DeviceType enum');
  return deviceType;
}

export function isDesktopPlatform(
  platform: ?string,
): platform is DesktopPlatform {
  return platform === 'macos' || platform === 'windows';
}

export function isWebPlatform(platform: ?string): platform is WebPlatform {
  return platform === 'web' || isDesktopPlatform(platform);
}

export function isPlatform(platform: ?string): platform is Platform {
  return isDeviceType(platform) || isWebPlatform(platform);
}

export type DeviceTokenUpdateRequest = {
  +deviceToken: ?string,
  +deviceType?: ?DeviceType,
  +platformDetails?: PlatformDetails,
};

export type PlatformDetails = {
  +platform: Platform,
  +codeVersion?: ?number,
  +stateVersion?: ?number,
  +majorDesktopVersion?: number,
};

export type LastCommunicatedPlatformDetails = {
  +platformDetails: PlatformDetails,
  +keyserverID: string,
};

export type VersionResponse = {
  +codeVersion: number,
  +ownerUsername: ?string,
  +ownerID: ?string,
};

export type GetVersionActionPayload = {
  +versionResponses: { +[keyserverId: string]: VersionResponse },
};
