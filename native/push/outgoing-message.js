// @flow

import * as React from 'react';
import { Platform } from 'react-native';
import { useStore } from 'react-redux';

import {
  threadIsPending,
  threadOtherMembers,
  userIsMember,
} from 'lib/shared/thread-utils.js';
import { trimText } from 'lib/utils/text-utils.js';

import { CommIOSNotifications } from './ios.js';
import type { AppState } from '../redux/state-types.js';

function useDonateOutgoingMessage(): (string, string) => void {
  const store = useStore<{ +getState: () => AppState }>();
  return React.useCallback(
    (threadID: string, creatorID: string) => {
      if (Platform.OS !== 'ios' || threadIsPending(threadID)) {
        return;
      }

      try {
        // A media upload may outlive the original thread or login session.
        const state = store.getState();
        const thread = state.threadStore.threadInfos[threadID];
        if (
          state.lifecycleState !== 'active' ||
          state.currentUserInfo?.id !== creatorID ||
          !thread ||
          !userIsMember(thread, creatorID)
        ) {
          return;
        }
        const recipients = threadOtherMembers(thread.members, creatorID);
        if (!recipients.length) {
          return;
        }

        let recipientID = null;
        let recipientName = null;
        if (recipients.length === 1) {
          const { id } = recipients[0];
          const username = state.userStore.userInfos[id]?.username;
          if (!username) {
            return;
          }
          recipientID = id;
          recipientName = trimText(username, 50);
        }
        CommIOSNotifications.donateOutgoingMessage(
          threadID,
          recipients.length,
          recipientID,
          recipientName,
        );
      } catch {
        // Suggestions must never mark an already sent message as failed.
      }
    },
    [store],
  );
}

export { useDonateOutgoingMessage };
