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

async function prepare(
  sizes: $ReadOnlyArray<number>,
  compact: boolean = false,
  codeVersion: number = 570,
) {
  const payloads = [];
  const api: EncryptedNotifUtilsAPI = {
    ...getConfig().encryptedNotifUtilsAPI,
    encryptSerializedNotifPayload: async (id, payload, fits) => {
      const size = sizes[payloads.length];
      payloads.push(JSON.parse(payload));
      if (!size) {
        throw new Error('simulated encryption failure');
      }
      const body = 'x'.repeat(size);
      return {
        encryptedData: { body, type: 1 },
        sizeLimitViolated: fits ? !fits(body, '1') : false,
      };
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
    codeVersion,
    notif => notif.length() <= 4096,
    communication,
  );
  return { ...result, payloads };
}

describe('keyserver iOS communication metadata', () => {
  it('includes the sender only inside encryption, even with a blob', async () => {
    for (const compact of [false, true]) {
      const { notification, payloads } = await prepare([100], compact);
      expect(payloads[0]).toMatchObject({
        communication,
        threadID: '123|4',
        ...(compact ? { blobHash: 'blob' } : { messageInfos: '[]' }),
      });
      expect(notification.payload).toHaveProperty('encryptedPayload');
      expect(notification.payload).not.toHaveProperty('communication');
    }
  });

  it('counts the final APNs envelope when deciding whether to retry', async () => {
    for (const version of [569, 570]) {
      const { notification } = await prepare([1], false, version);
      const max = 4096 - notification.length() + 1;
      const exact = await prepare([max], false, version);
      expect(exact.notification.length()).toBe(4096);
      expect(exact.payloadSizeExceeded).toBe(false);
      const over = await prepare([max + 1], false, version);
      expect(over.payloadSizeExceeded).toBe(true);
    }
  });

  it('drops only the optional sender if a compact push is too large', async () => {
    const result = await prepare([4096, 100], true);
    expect(result.payloads[1]).not.toHaveProperty('communication');
    expect(result.payloads[1]).toMatchObject({
      merged: 'preview',
      blobHash: 'blob',
    });
    expect(result.notification.payload).toHaveProperty('blobHolder', 'holder');
    expect(result.payloadSizeExceeded).toBe(false);
    expect((await prepare([4096, 4096], true)).payloadSizeExceeded).toBe(true);
  });

  it('retries inline failures and never adds sender fields to the fallback', async () => {
    const inline = await prepare([]);
    expect(inline.payloadSizeExceeded).toBe(true);
    const compact = await prepare([], true);
    expect(compact.payloadSizeExceeded).toBe(false);
    for (const { notification } of [inline, compact]) {
      expect(notification.payload).toHaveProperty('encryptionFailed', '1');
      expect(notification.payload).not.toHaveProperty('communication');
      expect(JSON.stringify(notification.payload)).not.toContain('sender-id');
    }
  });
});
