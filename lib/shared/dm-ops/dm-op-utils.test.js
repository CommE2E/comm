// @flow

import { getThreadUpdatesForNewMessages } from './dm-op-utils.js';
import { messageTypes } from '../../types/message-types-enum.js';
import { joinThreadSubscription } from '../../types/subscription-types.js';
import { threadTypes } from '../../types/thread-types-enum.js';
import { updateTypes } from '../../types/update-types-enum.js';
import { messageNotifyTypes } from '../messages/message-spec.js';
import { createThreadTimestamps } from '../thread-utils.js';

it('uses the latest qualifying message time for each DM thread update', () => {
  const message = {
    type: messageTypes.TEXT,
    threadID: 'thread',
    creatorID: 'sender',
    text: 'hello',
  } as const;
  const updates = getThreadUpdatesForNewMessages({
    rawMessageInfos: [
      { ...message, id: 'a', time: 20 },
      { ...message, id: 'b', time: 30 },
      { ...message, id: 'c', time: 10 },
    ],
    updateInfos: [],
    viewerID: 'viewer',
    messagesNotifyTypes: {
      a: messageNotifyTypes.SET_UNREAD,
      b: messageNotifyTypes.NONE,
      c: messageNotifyTypes.NOTIF_AND_SET_UNREAD,
    },
    threadInfos: {
      thread: {
        id: 'thread',
        type: threadTypes.PERSONAL,
        thick: true,
        minimallyEncoded: true,
        color: 'ffffff',
        creationTime: 1,
        members: [],
        roles: {},
        currentUser: {
          minimallyEncoded: true,
          role: null,
          permissions: '0',
          subscription: joinThreadSubscription,
          unread: false,
        },
        repliesCount: 0,
        timestamps: createThreadTimestamps(1, []),
      },
    },
  });

  expect(updates).toEqual([
    expect.objectContaining({
      type: updateTypes.UPDATE_THREAD,
      time: 30,
      threadInfo: expect.objectContaining({ repliesCount: 3 }),
    }),
    expect.objectContaining({
      type: updateTypes.UPDATE_THREAD_READ_STATUS,
      time: 20,
      unread: true,
    }),
  ]);
});
