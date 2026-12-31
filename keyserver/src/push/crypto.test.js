// @flow

import apn from '@parse/node-apn';

import type { EncryptedNotifUtilsAPI } from 'lib/types/notif-types.js';
import { getConfig } from 'lib/utils/config.js';

import { prepareEncryptedAPNsNotifications } from './crypto.js';

jest.mock('lib/utils/config.js');
jest.mock('lib/utils/olm-utility.js', () => ({
  getOlmUtility: () => ({ sha256: () => 'hash' }),
}));

const communication = {
  senderID: 'sender-id',
  senderName: 'Alice',
  recipientCount: 2,
};

async function prepare(compact: boolean, failEncryption: boolean) {
  const payloads = [];
  const api: EncryptedNotifUtilsAPI = {
    ...getConfig().encryptedNotifUtilsAPI,
    encryptSerializedNotifPayload: async (id, payload) => {
      payloads.push(JSON.parse(payload));
      if (failEncryption) {
        throw new Error('simulated encryption failure');
      }
      return { encryptedData: { body: 'ciphertext', type: 1 } };
    },
  };
  const notification = new apn.Notification();
  notification.id = 'id';
  notification.badge = 1;
  notification.sound = 'default';
  notification.body = 'preview';
  notification.payload = {
    threadID: '123|4',
    ...(compact
      ? { blobHash: 'blob', encryptionKey: 'key' }
      : { messageInfos: '[]' }),
  };
  const [result] = await prepareEncryptedAPNsNotifications(
    api,
    { keyserverID: '123' },
    [
      {
        cryptoID: 'crypto',
        deliveryID: 'token',
        blobHolder: compact ? 'holder' : undefined,
      },
    ],
    notification,
    570,
    communication,
  );
  return { notification: result.notification, payloads };
}

describe('communication in encrypted keyserver iOS notifications', () => {
  it('includes communication only inside encryption, even with a blob', async () => {
    for (const compact of [false, true]) {
      const { notification, payloads } = await prepare(compact, false);
      expect(payloads).toHaveLength(1);
      expect(payloads[0]).toMatchObject({
        communication,
        threadID: '123|4',
        merged: 'preview',
        ...(compact ? { blobHash: 'blob' } : { messageInfos: '[]' }),
      });
      expect(notification.payload).toHaveProperty('encryptedPayload');
      expect(notification.payload).not.toHaveProperty('communication');
    }
  });

  it('keeps communication out of the plaintext fallback', async () => {
    for (const compact of [false, true]) {
      const { notification } = await prepare(compact, true);
      expect(notification.payload).toHaveProperty('encryptionFailed', '1');
      expect(notification.payload).not.toHaveProperty('communication');
      expect(JSON.stringify(notification.payload)).not.toContain('sender-id');
    }
  });
});
