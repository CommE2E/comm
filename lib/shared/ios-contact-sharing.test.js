// @flow

import {
  getIOSContactSharing,
  getIOSContactSharingUpdate,
} from './ios-contact-sharing.js';
import { syncedMetadataNames } from '../types/synced-metadata-types.js';
import { userActionP2PMessageValidator } from '../types/tunnelbroker/user-actions-peer-to-peer-message-types.js';

jest.mock('../utils/config.js');

const key = syncedMetadataNames.SHARE_CONTACTS_WITH_IOS;

describe('Share Contacts with iOS', () => {
  it('defaults on and reads a restored opt-out', () => {
    expect(getIOSContactSharing({}).enabled).toBe(true);
    const off = { enabled: false, updatedAt: 10 };
    const entry = getIOSContactSharingUpdate({}, off);
    expect(entry).toEqual({ name: key, data: JSON.stringify(off) });
    expect(getIOSContactSharing({ [key]: JSON.stringify(off) })).toEqual(off);
  });

  it('rejects retries and older updates, preferring off on ties', () => {
    const on = { enabled: true, updatedAt: 10 };
    const off = { enabled: false, updatedAt: 10 };
    const metadata = { [key]: JSON.stringify(off) };
    expect(
      getIOSContactSharingUpdate(metadata, { ...on, updatedAt: 9 }),
    ).toBeNull();
    expect(getIOSContactSharingUpdate(metadata, on)).toBeNull();
    expect(getIOSContactSharingUpdate(metadata, off)).toBeNull();
    expect(
      getIOSContactSharingUpdate({ [key]: JSON.stringify(on) }, off),
    ).toEqual({
      name: key,
      data: JSON.stringify(off),
    });
    expect(
      getIOSContactSharingUpdate(metadata, { ...on, updatedAt: 11 }),
    ).toBeTruthy();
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
});
