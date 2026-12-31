// @flow

import { isOwnAppDevice } from './device-list-utils.js';
import { identityDeviceTypes } from '../types/identity-service-types.js';

jest.mock('./config.js');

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
  expect(isOwnAppDevice(sender, '1', devices)).toBe(true);
  expect(isOwnAppDevice(sender, '2', devices)).toBe(false);
  expect(isOwnAppDevice(sender, '1', [])).toBe(false);
  expect(
    isOwnAppDevice(sender, '1', [{ deviceID: 'phone', platformDetails: null }]),
  ).toBe(false);
  expect(isOwnAppDevice({ ...sender, deviceID: 'server' }, '1', devices)).toBe(
    false,
  );
});
