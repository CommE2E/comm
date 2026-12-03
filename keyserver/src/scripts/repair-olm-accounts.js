// @flow

import { endScript } from './utils.js';
import { updateOlmAccountPair } from '../updaters/olm-account-pair-updater.js';
import { fetchIdentityInfo } from '../user/identity.js';
import { getInboundKeysForUserDevice } from '../utils/identity-utils.js';
import {
  getContentSigningKey,
  publishSavedPrekeys,
} from '../utils/olm-utils.js';

async function repairOlmAccounts() {
  const identityInfo = await fetchIdentityInfo();
  if (!identityInfo) {
    throw new Error('The keyserver must already be registered with Identity');
  }
  const deviceID = await getContentSigningKey();
  const readAdvertisedKeys = () =>
    getInboundKeysForUserDevice(identityInfo.userId, deviceID);
  const advertised = await readAdvertisedKeys();

  await updateOlmAccountPair((content, notifications) => {
    const pending =
      content.unpublished_prekey() || notifications.unpublished_prekey();
    if (
      !pending &&
      (content.prekey() !== advertised.contentPrekey ||
        notifications.prekey() !== advertised.notifPrekey)
    ) {
      content.generate_prekey();
      notifications.generate_prekey();
    }
  });
  await publishSavedPrekeys();

  const published = await readAdvertisedKeys();
  await updateOlmAccountPair((content, notifications) => {
    if (
      content.prekey() !== published.contentPrekey ||
      notifications.prekey() !== published.notifPrekey
    ) {
      throw new Error('Identity and the saved signed prekeys still differ');
    }
  });
  console.log('Verified both signed prekeys.');
}

void (async () => {
  try {
    await repairOlmAccounts();
  } catch (e) {
    console.error('Olm account repair failed:', e.message);
    process.exitCode = 1;
  } finally {
    endScript();
  }
})();
