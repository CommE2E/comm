// @flow

import {
  type APNsNotifInputData,
  createAPNsVisualNotification,
} from './apns-notif-creators.js';
import { getAPNsCommunication } from '../shared/notif-utils.js';
import { messageTypes } from '../types/message-types-enum.js';
import type { TextMessageInfo } from '../types/messages/text.js';
import type { RelativeMemberInfo } from '../types/minimally-encoded-thread-permissions-types.js';
import type { EncryptedNotifUtilsAPI } from '../types/notif-types.js';
import { getConfig } from '../utils/config.js';

jest.mock('../utils/config.js');

const creator = { id: 'sender', username: 'Alice', isViewer: false };
const message: TextMessageInfo = {
  type: messageTypes.TEXT,
  threadID: 'thread',
  creator,
  time: 1,
  text: 'hello',
};
const members: RelativeMemberInfo[] = ['viewer', 'sender', 'other'].map(id => ({
  id,
  username: id,
  isViewer: id === 'viewer',
  isSender: id === 'sender',
  role: 'member',
  minimallyEncoded: true,
}));

const communication = {
  senderID: 'sender',
  senderName: 'Alice',
  recipientCount: 2,
};

describe('getAPNsCommunication', () => {
  it('identifies the author, not the recipient or sending device', async () => {
    expect(await getAPNsCommunication([message], members)).toEqual(
      communication,
    );
    expect(await getAPNsCommunication([message], members.slice(0, 2))).toEqual({
      ...communication,
      recipientCount: 1,
    });
  });

  it('omits metadata if name resolution fails', async () => {
    const result = await getAPNsCommunication([message], members, async () => {
      throw new Error('unavailable');
    });
    expect(result).toBeNull();
  });

  it('skips mixed, anonymous and non-message notifications', async () => {
    const second = { ...message, creator: { ...creator, id: 'other' } };
    const anonymous = { ...message, creator: { ...creator, username: null } };
    expect(await getAPNsCommunication([message, second], members)).toBeNull();
    expect(await getAPNsCommunication([anonymous], members)).toBeNull();
    const reaction = {
      type: messageTypes.COMPOUND_REACTION,
      creator,
      time: 1,
      threadID: 'thread',
      targetMessageID: 'target',
      reactions: {},
    };
    expect(await getAPNsCommunication([reaction], members)).toBeNull();
  });
});

const input: APNsNotifInputData = {
  senderDeviceDescriptor: { senderDeviceID: 'device' },
  uniqueID: 'id',
  notifTexts: { title: 'Chat', body: 'hello', merged: 'Alice to Chat: hello' },
  threadID: 'thread',
  collapseKey: undefined,
  newRawMessageInfos: [
    {
      threadID: 'thread',
      type: messageTypes.TEXT,
      creatorID: 'sender',
      time: 1,
      text: 'hello',
    },
  ],
  badgeOnly: false,
  platformDetails: { platform: 'ios', codeVersion: 570 },
  communication,
};

async function prepare(
  data: APNsNotifInputData,
  sizes: $ReadOnlyArray<number>,
) {
  const payloads = [];
  const api: EncryptedNotifUtilsAPI = {
    ...getConfig().encryptedNotifUtilsAPI,
    getNotifByteSize: str => new TextEncoder().encode(str).length,
    getEncryptedNotifHash: async () => 'hash',
    uploadLargeNotifPayload: async () => ({
      blobHash: 'blob',
      encryptionKey: 'key',
      blobHolders: ['holder'],
    }),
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
  const { targetedNotifications } = await createAPNsVisualNotification(
    api,
    data,
    [{ cryptoID: 'crypto', deliveryID: 'token' }],
  );
  return { notification: targetedNotifications[0]?.notification, payloads };
}

describe('encrypted iOS communication metadata', () => {
  it('keeps the sender inside the encrypted payload', async () => {
    const { notification, payloads } = await prepare(input, [100]);
    expect(payloads[0]).toMatchObject({ communication, threadID: 'thread' });
    expect(notification).not.toHaveProperty('communication');
    expect(notification).toHaveProperty('encryptedPayload');
  });

  it('retains the sender when messageInfos moves to a blob', async () => {
    const { payloads } = await prepare(input, [4096, 100]);
    expect(payloads[0]).toHaveProperty('messageInfos');
    expect(payloads[1]).not.toHaveProperty('messageInfos');
    expect(payloads[1]).toMatchObject({ communication, blobHash: 'blob' });
  });

  it('drops metadata if the compact push still exceeds 4KB', async () => {
    const { notification, payloads } = await prepare(input, [4096, 4096, 100]);
    expect(payloads[2]).not.toHaveProperty('communication');
    expect(payloads[2]).toMatchObject({
      blobHolder: 'holder',
      merged: input.notifTexts.merged,
    });
    expect(notification).toHaveProperty('encryptedPayload', 'x'.repeat(100));
  });

  it('does not return an oversized final alert', async () => {
    const { notification } = await prepare(input, [4096, 4096, 4096]);
    expect(notification).toBeUndefined();
  });

  it('omits metadata on badge-only and legacy paths', async () => {
    const badge = await prepare({ ...input, badgeOnly: true }, [100]);
    expect(badge.payloads[0]).not.toHaveProperty('communication');
    const legacy = await prepare(
      {
        ...input,
        platformDetails: { platform: 'ios', codeVersion: 198 },
      },
      [],
    );
    expect(legacy.notification).not.toHaveProperty('communication');
  });

  it('does not expose metadata on encryption failure', async () => {
    for (const sizes of [[], [4096]]) {
      const failed = await prepare(input, sizes);
      expect(failed.notification).toHaveProperty('encryptionFailed', '1');
      expect(failed.notification).not.toHaveProperty('communication');
    }
  });
});
