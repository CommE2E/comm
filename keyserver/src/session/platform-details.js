// @flow

import type { PlatformDetails } from 'lib/types/device-types.js';

function platformDetailsFromCookie(
  platform: ?string,
  versionsJSON: ?string,
): ?PlatformDetails {
  if (
    platform !== 'ios' &&
    platform !== 'android' &&
    platform !== 'web' &&
    platform !== 'windows' &&
    platform !== 'macos'
  ) {
    return null;
  }

  const versions = versionsJSON && JSON.parse(versionsJSON);
  if (!versions) {
    return { platform };
  }
  const { codeVersion, stateVersion, majorDesktopVersion } = versions;
  const details = { platform, codeVersion, stateVersion };
  return majorDesktopVersion ? { ...details, majorDesktopVersion } : details;
}

export { platformDetailsFromCookie };
