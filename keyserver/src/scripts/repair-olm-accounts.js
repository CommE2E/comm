// @flow

import type { Account as OlmAccount } from '@commapp/vodozemac';

import { getAccountOneTimeKeys } from 'lib/utils/olm-utils.js';

import { endScript } from './utils.js';
import { updateOlmAccountPair } from '../updaters/olm-account-pair-updater.js';
import { fetchIdentityInfo } from '../user/identity.js';
import {
  getInboundKeysForUserDevice,
  uploadOneTimeKeys,
} from '../utils/identity-utils.js';
import {
  getContentSigningKey,
  publishSavedPrekeys,
} from '../utils/olm-utils.js';

const refillSize = 5;

// Stop the keyserver workers first so normal refills cannot take the batch.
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
    getAccountOneTimeKeys(content, refillSize);
    getAccountOneTimeKeys(notifications, refillSize);
  });
  await publishSavedPrekeys();

  // Identity appends OTKs. Claim the batch before sending it so a lost
  // acknowledgement cannot cause a retry to publish the same OTK twice.
  const takeBatch = (account: OlmAccount) => {
    const keys = [...account.one_time_keys().values()];
    if (keys.length !== refillSize) {
      throw new Error(
        'Unexpected one-time key count in the saved repair batch',
      );
    }
    account.mark_keys_as_published();
    return keys;
  };
  const { contentKeys, notifKeys } = await updateOlmAccountPair(
    (content, notifications) => ({
      contentKeys: takeBatch(content),
      notifKeys: takeBatch(notifications),
    }),
  );
  await uploadOneTimeKeys(identityInfo, contentKeys, notifKeys);

  const published = await readAdvertisedKeys();
  await updateOlmAccountPair((content, notifications) => {
    if (
      content.prekey() !== published.contentPrekey ||
      notifications.prekey() !== published.notifPrekey
    ) {
      throw new Error('Identity and the saved signed prekeys still differ');
    }
  });
  console.log(
    `Verified both signed prekeys. Uploaded ${contentKeys.length} content and ${notifKeys.length} notification one-time keys.`,
  );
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
