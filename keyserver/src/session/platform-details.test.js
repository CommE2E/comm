// @flow

import { platformDetailsFromCookie } from './platform-details.js';

describe('platformDetailsFromCookie', () => {
  it('handles a membership with no matching push cookie', () => {
    expect(platformDetailsFromCookie(null, null)).toBeNull();
  });

  it('does not invent a device for an unknown platform', () => {
    expect(platformDetailsFromCookie('unknown', '{}')).toBeNull();
  });

  it('preserves the platform when versions are missing', () => {
    expect(platformDetailsFromCookie('ios', null)).toStrictEqual({
      platform: 'ios',
    });
  });

  it('retains desktop version information', () => {
    const versions = {
      codeVersion: 216,
      stateVersion: 5,
      majorDesktopVersion: 9,
    };
    expect(
      platformDetailsFromCookie('macos', JSON.stringify(versions)),
    ).toStrictEqual({ platform: 'macos', ...versions });
  });
});
