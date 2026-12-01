// @flow

import { type Account as OlmAccount } from '@commapp/vodozemac';
import invariant from 'invariant';

import type { IdentityNewDeviceKeyUpload } from 'lib/types/identity-service-types.js';
import { ServerError } from 'lib/utils/errors.js';
import {
  getAccountPrekeysSet,
  retrieveAccountKeysSet,
  shouldForgetPrekey,
  shouldRotatePrekey,
} from 'lib/utils/olm-utils.js';

import { publishPrekeys, uploadOneTimeKeys } from './identity-utils.js';
import { unpickleAccountAndUseCallback } from './olm-objects.js';
import { fetchPickledOlmAccount } from '../fetchers/olm-account-fetchers.js';
import { fetchCallUpdateOlmAccount } from '../updaters/olm-account-updater.js';
import type { IdentityInfo } from '../user/identity.js';
import { verifyUserLoggedIn } from '../user/login.js';

async function markPrekeysAsPublished(): Promise<void> {
  await Promise.all([
    fetchCallUpdateOlmAccount('content', (contentAccount: OlmAccount) => {
      contentAccount.mark_prekey_as_published();
    }),
    fetchCallUpdateOlmAccount('notifications', (notifAccount: OlmAccount) => {
      notifAccount.mark_prekey_as_published();
    }),
  ]);
}

async function getNewDeviceKeyUpload(): Promise<IdentityNewDeviceKeyUpload> {
  let contentIdentityKeys: string;
  let contentOneTimeKeys: $ReadOnlyArray<string>;
  let contentPrekey: string;
  let contentPrekeySignature: string;

  let notifIdentityKeys: string;
  let notifOneTimeKeys: $ReadOnlyArray<string>;
  let notifPrekey: string;
  let notifPrekeySignature: string;

  let contentAccountInfo: OlmAccount;

  await Promise.all([
    fetchCallUpdateOlmAccount('content', (contentAccount: OlmAccount) => {
      const { identityKeys, oneTimeKeys, prekey, prekeySignature } =
        retrieveAccountKeysSet(contentAccount);
      contentIdentityKeys = identityKeys;
      contentOneTimeKeys = oneTimeKeys;
      contentPrekey = prekey;
      contentPrekeySignature = prekeySignature;
      contentAccountInfo = contentAccount;
      contentAccount.mark_keys_as_published();
    }),
    fetchCallUpdateOlmAccount('notifications', (notifAccount: OlmAccount) => {
      const { identityKeys, oneTimeKeys, prekey, prekeySignature } =
        retrieveAccountKeysSet(notifAccount);
      notifIdentityKeys = identityKeys;
      notifOneTimeKeys = oneTimeKeys;
      notifPrekey = prekey;
      notifPrekeySignature = prekeySignature;
      notifAccount.mark_keys_as_published();
    }),
  ]);

  invariant(
    contentIdentityKeys,
    'content identity keys not set after fetchCallUpdateOlmAccount',
  );
  invariant(
    notifIdentityKeys,
    'notif identity keys not set after fetchCallUpdateOlmAccount',
  );
  invariant(
    contentPrekey,
    'content prekey not set after fetchCallUpdateOlmAccount',
  );
  invariant(
    notifPrekey,
    'notif prekey not set after fetchCallUpdateOlmAccount',
  );
  invariant(
    contentPrekeySignature,
    'content prekey signature not set after fetchCallUpdateOlmAccount',
  );
  invariant(
    notifPrekeySignature,
    'notif prekey signature not set after fetchCallUpdateOlmAccount',
  );
  invariant(
    contentOneTimeKeys,
    'content one-time keys not set after fetchCallUpdateOlmAccount',
  );
  invariant(
    notifOneTimeKeys,
    'notif one-time keys not set after fetchCallUpdateOlmAccount',
  );

  invariant(
    contentAccountInfo,
    'content account info not set after fetchCallUpdateOlmAccount',
  );

  const identityKeysBlob = {
    primaryIdentityPublicKeys: JSON.parse(contentIdentityKeys),
    notificationIdentityPublicKeys: JSON.parse(notifIdentityKeys),
  };
  const keyPayload = JSON.stringify(identityKeysBlob);
  const keyPayloadSignature = contentAccountInfo.sign(keyPayload);

  return {
    keyPayload,
    keyPayloadSignature,
    contentPrekey,
    contentPrekeySignature,
    notifPrekey,
    notifPrekeySignature,
    contentOneTimeKeys,
    notifOneTimeKeys,
  };
}

async function uploadNewOneTimeKeys(numberOfKeys: number) {
  const identityInfo = await verifyUserLoggedIn();
  if (!identityInfo) {
    throw new ServerError('missing_identity_info');
  }

  let contentOneTimeKeys: ?$ReadOnlyArray<string>;
  let notifOneTimeKeys: ?$ReadOnlyArray<string>;

  await Promise.all([
    fetchCallUpdateOlmAccount('content', (contentAccount: OlmAccount) => {
      contentAccount.generate_one_time_keys(numberOfKeys);
      contentOneTimeKeys = [...contentAccount.one_time_keys().values()];
      contentAccount.mark_keys_as_published();
    }),
    fetchCallUpdateOlmAccount('notifications', (notifAccount: OlmAccount) => {
      notifAccount.generate_one_time_keys(numberOfKeys);
      notifOneTimeKeys = [...notifAccount.one_time_keys().values()];
      notifAccount.mark_keys_as_published();
    }),
  ]);

  invariant(
    contentOneTimeKeys,
    'content one-time keys not set after fetchCallUpdateOlmAccount',
  );
  invariant(
    notifOneTimeKeys,
    'notif one-time keys not set after fetchCallUpdateOlmAccount',
  );

  await uploadOneTimeKeys(identityInfo, contentOneTimeKeys, notifOneTimeKeys);
}

async function getContentSigningKey(): Promise<string> {
  const pickledOlmAccount = await fetchPickledOlmAccount('content');
  const getAccountEd25519Key: (account: OlmAccount) => string = (
    account: OlmAccount,
  ) => account.ed25519_key;

  const { result } = await unpickleAccountAndUseCallback(
    pickledOlmAccount,
    getAccountEd25519Key,
  );
  return result;
}

async function signUsingOlmAccount(message: string): Promise<string> {
  const pickledAccount = await fetchPickledOlmAccount('content');

  const signUsingAccount: (account: OlmAccount) => string = (
    account: OlmAccount,
  ) => account.sign(message);

  const { result } = await unpickleAccountAndUseCallback(
    pickledAccount,
    signUsingAccount,
  );
  return result;
}

function validateAndUploadAccountPrekeys(
  contentAccount: OlmAccount,
  notifAccount: OlmAccount,
): Promise<void> {
  if (contentAccount.unpublished_prekey()) {
    return publishPrekeysToIdentity(contentAccount, notifAccount);
  }
  // Since keys are rotated synchronously, only check validity of one
  if (shouldRotatePrekey(contentAccount)) {
    contentAccount.generate_prekey();
    notifAccount.generate_prekey();
    return publishPrekeysToIdentity(contentAccount, notifAccount);
  }
  if (shouldForgetPrekey(contentAccount)) {
    contentAccount.forget_old_prekey();
    notifAccount.forget_old_prekey();
  }
  return Promise.resolve();
}

async function publishPrekeysToIdentity(
  contentAccount: OlmAccount,
  notifAccount: OlmAccount,
  identityInfo?: IdentityInfo,
): Promise<void> {
  const deviceID = contentAccount.ed25519_key;

  const { prekey: contentPrekey, prekeySignature: contentPrekeySignature } =
    getAccountPrekeysSet(contentAccount);
  const { prekey: notifPrekey, prekeySignature: notifPrekeySignature } =
    getAccountPrekeysSet(notifAccount);

  if (!contentPrekeySignature || !notifPrekeySignature) {
    throw new ServerError('invalid_prekey');
  }

  if (!identityInfo) {
    identityInfo = await verifyUserLoggedIn();
  }
  await publishPrekeys(
    identityInfo,
    deviceID,
    contentPrekey,
    contentPrekeySignature,
    notifPrekey,
    notifPrekeySignature,
  );

  contentAccount.mark_prekey_as_published();
  notifAccount.mark_prekey_as_published();
}

export {
  uploadNewOneTimeKeys,
  getContentSigningKey,
  validateAndUploadAccountPrekeys,
  publishPrekeysToIdentity,
  getNewDeviceKeyUpload,
  markPrekeysAsPublished,
  signUsingOlmAccount,
};
