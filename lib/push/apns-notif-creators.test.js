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
  username: id === creator.id ? creator.username : id,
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
    const group = await getAPNsCommunication([message], members);
    expect(group).toEqual(communication);
    const direct = await getAPNsCommunication([message], members.slice(0, 2));
    expect(direct).toEqual({
      ...communication,
      recipientCount: 1,
    });
  });

  it('omits communication if name resolution fails', async () => {
    const result = await getAPNsCommunication([message], members, async () => {
      throw new Error('unavailable');
    });
    expect(result).toBeNull();
  });

  it('uses member data, not a placeholder in the hydrated message', async () => {
    const placeholder = {
      ...message,
      creator: { ...creator, username: 'anonymous' },
    };
    const missing = await getAPNsCommunication([placeholder], []);
    expect(missing).toBeNull();
    const unnamed = await getAPNsCommunication(
      [placeholder],
      [{ ...members[1], username: null }],
    );
    expect(unnamed).toBeNull();
    const known = await getAPNsCommunication([placeholder], members);
    expect(known).toEqual(communication);
  });

  it('skips mixed, self and non-message notifications', async () => {
    const second = { ...message, creator: { ...creator, id: 'other' } };
    const mixed = await getAPNsCommunication([message, second], members);
    expect(mixed).toBeNull();
    const self = await getAPNsCommunication(
      [message],
      [{ ...members[1], isViewer: true }],
    );
    expect(self).toBeNull();
    const reaction = {
      type: messageTypes.COMPOUND_REACTION,
      creator,
      time: 1,
      threadID: 'thread',
      targetMessageID: 'target',
      reactions: {},
    };
    const nonMessage = await getAPNsCommunication([reaction], members);
    expect(nonMessage).toBeNull();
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
  devices: $ReadOnlyArray<string> = ['token'],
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
    devices.map(id => ({ cryptoID: id, deliveryID: id })),
  );
  return {
    notification: targetedNotifications[0]?.notification,
    targetedNotifications,
    payloads,
  };
}

describe('communication in encrypted iOS notifications', () => {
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

  it('keeps one fitting notification per device across both attempts', async () => {
    const { targetedNotifications, payloads } = await prepare(
      input,
      [100, 4096, 200],
      ['first', 'second'],
    );
    expect(payloads).toHaveLength(3);
    expect(targetedNotifications).toMatchObject([
      {
        deliveryID: 'first',
        notification: { encryptedPayload: 'x'.repeat(100) },
      },
      {
        deliveryID: 'second',
        notification: { encryptedPayload: 'x'.repeat(200) },
      },
    ]);
  });

  it('drops communication if the compact push still exceeds 4KB', async () => {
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

  it('omits communication on badge-only and legacy paths', async () => {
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

  it('does not expose communication on encryption failure', async () => {
    for (const sizes of [[], [4096]]) {
      const failed = await prepare(input, sizes);
      expect(failed.notification).toHaveProperty('encryptionFailed', '1');
      expect(failed.notification).not.toHaveProperty('communication');
    }
  });
});
