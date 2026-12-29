// @flow

import invariant from 'invariant';
import _groupBy from 'lodash/fp/groupBy.js';
import * as React from 'react';
import uuid from 'uuid';

import { type ProcessDMOperationUtilities } from './dm-op-spec.js';
import { dmOpSpecs } from './dm-op-specs.js';
import {
  type OutboundDMOperationSpecification,
  type OutboundDMOperationSpecificationRecipients,
  dmOperationSpecificationTypes,
} from './dm-op-types.js';
import { useProcessAndSendDMOperation } from './process-dm-ops.js';
import {
  setMissingDeviceListsActionType,
  removePeerUsersActionType,
} from '../../actions/aux-user-actions.js';
import { useFindUserIdentities } from '../../actions/find-user-identities-actions.js';
import { ENSCacheContext } from '../../components/ens-cache-provider.react.js';
import { NeynarClientContext } from '../../components/neynar-client-provider.react.js';
import { useLoggedInUserInfo } from '../../hooks/account-hooks.js';
import { useGetLatestMessageEdit } from '../../hooks/latest-message-edit.js';
import { useGetAndUpdateDeviceListsForUsers } from '../../hooks/peer-list-hooks.js';
import { mergeUpdatesWithMessageInfos } from '../../reducers/message-reducer.js';
import {
  thickRawThreadInfosSelector,
  threadInfoSelector,
} from '../../selectors/thread-selectors.js';
import { getAllPeerUserIDAndDeviceIDs } from '../../selectors/user-selectors.js';
import { type P2PMessageRecipient } from '../../tunnelbroker/peer-to-peer-context.js';
import type {
  DMAddMembersOperation,
  DMAddViewerToThreadMembersOperation,
  DMOperation,
} from '../../types/dm-ops.js';
import type { RawMessageInfo } from '../../types/message-types.js';
import type { ThreadInfo } from '../../types/minimally-encoded-thread-permissions-types.js';
import {
  outboundP2PMessageStatuses,
  type OutboundP2PMessage,
} from '../../types/sqlite-types.js';
import { thickThreadTypes } from '../../types/thread-types-enum.js';
import type { RawThreadInfos } from '../../types/thread-types.js';
import {
  type DMOperationP2PMessage,
  userActionsP2PMessageTypes,
} from '../../types/tunnelbroker/user-actions-peer-to-peer-message-types.js';
import { updateTypes } from '../../types/update-types-enum.js';
import type {
  AccountDeletionUpdateInfo,
  ClientUpdateInfo,
} from '../../types/update-types.js';
import { getConfig } from '../../utils/config.js';
import { getContentSigningKey } from '../../utils/crypto-utils.js';
import { useSelector, useDispatch } from '../../utils/redux-utils.js';
import { IdentityClientContext } from '../identity-client-context.js';
import {
  type MessageNotifyType,
  messageNotifyTypes,
} from '../messages/message-spec.js';
import { messageSpecs } from '../messages/message-specs.js';
import {
  expectedAccountDeletionUpdateTimeout,
  userHasDeviceList,
  deviceListCanBeRequestedForUser,
} from '../thread-utils.js';
import { getCreateThickRawThreadInfoInputFromThreadInfo } from '../threads/protocols/dm-thread-protocol.js';

function generateMessagesToPeers(
  plaintextMessage: string,
  peers: $ReadOnlyArray<{
    +userID: string,
    +deviceID: string,
  }>,
  supportsAutoRetry: boolean,
): $ReadOnlyArray<OutboundP2PMessage> {
  const outboundP2PMessages = [];
  for (const peer of peers) {
    const messageToPeer: OutboundP2PMessage = {
      messageID: uuid.v4(),
      deviceID: peer.deviceID,
      userID: peer.userID,
      timestamp: new Date().getTime().toString(),
      plaintext: plaintextMessage,
      ciphertext: '',
      status: outboundP2PMessageStatuses.persisted,
      supportsAutoRetry,
    };
    outboundP2PMessages.push(messageToPeer);
  }
  return outboundP2PMessages;
}

function useCreateMessagesToPeersFromDMOp(): (
  operation: DMOperation,
  recipients: OutboundDMOperationSpecificationRecipients,
) => Promise<$ReadOnlyArray<OutboundP2PMessage>> {
  const allPeerUserIDAndDeviceIDs = useSelector(getAllPeerUserIDAndDeviceIDs);
  const utilities = useSendDMOperationUtils();
  const auxUserInfos = useSelector(state => state.auxUserStore.auxUserInfos);
  const getAndUpdateDeviceListsForUsers = useGetAndUpdateDeviceListsForUsers();
  const dispatch = useDispatch();

  const getUsersWithoutDeviceList = React.useCallback(
    (userIDs: $ReadOnlyArray<string>) => {
      const missingDeviceListsUserIDs: Array<string> = [];
      for (const userID of userIDs) {
        const supportsThickThreads = userHasDeviceList(userID, auxUserInfos);
        const deviceListCanBeRequested = deviceListCanBeRequestedForUser(
          userID,
          auxUserInfos,
        );
        if (!supportsThickThreads && deviceListCanBeRequested) {
          missingDeviceListsUserIDs.push(userID);
        }
      }
      return missingDeviceListsUserIDs;
    },
    [auxUserInfos],
  );

  const getMissingPeers = React.useCallback(
    async (
      userIDs: $ReadOnlyArray<string>,
    ): Promise<$ReadOnlyArray<P2PMessageRecipient>> => {
      const missingDeviceListsUserIDs = getUsersWithoutDeviceList(userIDs);
      if (missingDeviceListsUserIDs.length === 0) {
        return [];
      }

      const deviceLists = await getAndUpdateDeviceListsForUsers(
        missingDeviceListsUserIDs,
        true,
      );

      if (!deviceLists) {
        return [];
      }

      const missingUsers: $ReadOnlyArray<string> =
        missingDeviceListsUserIDs.filter(id => !deviceLists[id]);
      const time = Date.now();
      const shouldDeleteUser = (userID: string) =>
        !!auxUserInfos[userID]?.accountMissingStatus &&
        auxUserInfos[userID].accountMissingStatus.missingSince <
          time - expectedAccountDeletionUpdateTimeout;

      const nonDeletedUsers = missingUsers.filter(
        userID => !shouldDeleteUser(userID),
      );
      if (nonDeletedUsers.length > 0) {
        dispatch({
          type: setMissingDeviceListsActionType,
          payload: {
            usersMissingFromIdentity: {
              userIDs: nonDeletedUsers,
              time,
            },
          },
        });
      }

      const deletedUsers = missingUsers.filter(shouldDeleteUser);
      if (deletedUsers.length > 0) {
        const deleteUserUpdates: $ReadOnlyArray<AccountDeletionUpdateInfo> =
          deletedUsers.map(deletedUserID => ({
            type: updateTypes.DELETE_ACCOUNT,
            time,
            id: uuid.v4(),
            deletedUserID,
          }));
        dispatch({
          type: removePeerUsersActionType,
          payload: { updatesResult: { newUpdates: deleteUserUpdates } },
        });
      }

      const updatedPeers: Array<P2PMessageRecipient> = [];
      for (const userID of missingDeviceListsUserIDs) {
        if (deviceLists[userID] && deviceLists[userID].devices.length > 0) {
          updatedPeers.push(
            ...deviceLists[userID].devices.map(deviceID => ({
              deviceID,
              userID,
            })),
          );
        }
      }
      return updatedPeers;
    },
    [
      auxUserInfos,
      dispatch,
      getAndUpdateDeviceListsForUsers,
      getUsersWithoutDeviceList,
    ],
  );

  return React.useCallback(
    async (
      operation: DMOperation,
      recipients: OutboundDMOperationSpecificationRecipients,
    ): Promise<$ReadOnlyArray<OutboundP2PMessage>> => {
      const { viewerID, rawThreadInfos } = utilities;
      if (!viewerID) {
        return [];
      }

      let peerUserIDAndDeviceIDs = allPeerUserIDAndDeviceIDs;
      if (recipients.type === 'self_devices') {
        peerUserIDAndDeviceIDs = allPeerUserIDAndDeviceIDs.filter(
          peer => peer.userID === viewerID,
        );
      } else if (recipients.type === 'some_users') {
        const missingPeers = await getMissingPeers(recipients.userIDs);
        const updatedPeers = [...allPeerUserIDAndDeviceIDs, ...missingPeers];

        const userIDs = new Set(recipients.userIDs);
        peerUserIDAndDeviceIDs = updatedPeers.filter(peer =>
          userIDs.has(peer.userID),
        );
      } else if (recipients.type === 'all_thread_members') {
        const { threadID } = recipients;
        if (!rawThreadInfos[threadID]) {
          console.log(
            `all_thread_members called for threadID ${threadID}, which is ` +
              'missing from the ThreadStore. if sending a message soon after ' +
              'thread creation, consider some_users instead',
          );
        }
        const members = rawThreadInfos[recipients.threadID]?.members ?? [];
        const memberIDs = members.map(member => member.id);

        const missingPeers = await getMissingPeers(memberIDs);
        const updatedPeers = [...allPeerUserIDAndDeviceIDs, ...missingPeers];

        const userIDs = new Set(memberIDs);
        peerUserIDAndDeviceIDs = updatedPeers.filter(peer =>
          userIDs.has(peer.userID),
        );
      } else if (recipients.type === 'some_devices') {
        const deviceIDs = new Set(recipients.deviceIDs);
        peerUserIDAndDeviceIDs = allPeerUserIDAndDeviceIDs.filter(peer =>
          deviceIDs.has(peer.deviceID),
        );
      }

      const thisDeviceID = await getContentSigningKey();
      const targetPeers = peerUserIDAndDeviceIDs.filter(
        peer => peer.deviceID !== thisDeviceID,
      );
      const opMessage: DMOperationP2PMessage = {
        type: userActionsP2PMessageTypes.DM_OPERATION,
        op: operation,
      };
      const plaintext = JSON.stringify(opMessage);
      return generateMessagesToPeers(
        plaintext,
        targetPeers,
        dmOpSpecs[operation.type].supportsAutoRetry,
      );
    },
    [allPeerUserIDAndDeviceIDs, getMissingPeers, utilities],
  );
}

function useAddDMThreadMembers(): (
  newMemberIDs: $ReadOnlyArray<string>,
  threadInfo: ThreadInfo,
) => Promise<void> {
  const viewerID = useSelector(
    state => state.currentUserInfo && state.currentUserInfo.id,
  );
  const processAndSendDMOperation = useProcessAndSendDMOperation();
  const threadInfos = useSelector(state => state.threadStore.threadInfos);

  return React.useCallback(
    async (newMemberIDs: $ReadOnlyArray<string>, threadInfo: ThreadInfo) => {
      const rawThreadInfo = threadInfos[threadInfo.id];
      invariant(rawThreadInfo.thick, 'thread should be thick');
      const existingThreadDetails =
        getCreateThickRawThreadInfoInputFromThreadInfo(rawThreadInfo);

      const messageID = uuid.v4();

      invariant(viewerID, 'viewerID should be set');
      const addViewerToThreadMembersOperation: DMAddViewerToThreadMembersOperation =
        {
          type: 'add_viewer_to_thread_members',
          existingThreadDetails,
          editorID: viewerID,
          time: Date.now(),
          messageID,
          addedUserIDs: newMemberIDs,
        };
      const viewerOperationSpecification: OutboundDMOperationSpecification = {
        type: dmOperationSpecificationTypes.OUTBOUND,
        op: addViewerToThreadMembersOperation,
        recipients: {
          type: 'some_users',
          userIDs: newMemberIDs,
        },
        sendOnly: true,
      };

      invariant(viewerID, 'viewerID should be set');
      const addMembersOperation: DMAddMembersOperation = {
        type: 'add_members',
        threadID: threadInfo.id,
        editorID: viewerID,
        time: Date.now(),
        messageID,
        addedUserIDs: newMemberIDs,
      };
      const newMemberIDsSet = new Set<string>(newMemberIDs);
      const recipientsThreadID =
        threadInfo.type === thickThreadTypes.THICK_SIDEBAR &&
        threadInfo.parentThreadID
          ? threadInfo.parentThreadID
          : threadInfo.id;

      const existingMembers =
        threadInfos[recipientsThreadID]?.members
          ?.map(member => member.id)
          ?.filter(memberID => !newMemberIDsSet.has(memberID)) ?? [];

      const addMembersOperationSpecification: OutboundDMOperationSpecification =
        {
          type: dmOperationSpecificationTypes.OUTBOUND,
          op: addMembersOperation,
          recipients: {
            type: 'some_users',
            userIDs: existingMembers,
          },
        };

      await Promise.all([
        processAndSendDMOperation(viewerOperationSpecification),
        processAndSendDMOperation(addMembersOperationSpecification),
      ]);
    },
    [processAndSendDMOperation, threadInfos, viewerID],
  );
}

type GetThreadUpdatesForNewMessagesInputType = {
  +rawMessageInfos: $ReadOnlyArray<RawMessageInfo>,
  +updateInfos: $ReadOnlyArray<ClientUpdateInfo>,
  +threadInfos: RawThreadInfos,
  +messagesNotifyTypes: { +[messageID: string]: MessageNotifyType },
  +viewerID: ?string,
};
function getThreadUpdatesForNewMessages(
  input: GetThreadUpdatesForNewMessagesInputType,
): Array<ClientUpdateInfo> {
  const {
    rawMessageInfos,
    updateInfos,
    threadInfos,
    messagesNotifyTypes,
    viewerID,
  } = input;

  if (!viewerID) {
    return [];
  }

  const { rawMessageInfos: allNewMessageInfos } = mergeUpdatesWithMessageInfos(
    rawMessageInfos,
    updateInfos,
  );
  const messagesByThreadID = _groupBy<string, RawMessageInfo>(
    message => message.threadID,
  )(allNewMessageInfos);

  const newUpdateInfos: Array<ClientUpdateInfo> = [];
  for (const threadID in messagesByThreadID) {
    const repliesCountIncreasingMessages = messagesByThreadID[threadID].filter(
      message => messageSpecs[message.type].includedInRepliesCount,
    );

    let threadInfo = threadInfos[threadID];

    if (repliesCountIncreasingMessages.length > 0) {
      const repliesCountIncreaseTime = Math.max(
        ...repliesCountIncreasingMessages.map(message => message.time),
      );
      const oldRepliesCount = threadInfo?.repliesCount ?? 0;
      const newThreadInfo = {
        ...threadInfo,
        repliesCount: oldRepliesCount + repliesCountIncreasingMessages.length,
      };
      newUpdateInfos.push({
        type: updateTypes.UPDATE_THREAD,
        id: uuid.v4(),
        time: repliesCountIncreaseTime,
        threadInfo: newThreadInfo,
      });
      threadInfo = newThreadInfo;
    }

    const messagesAffectingUnreadStatus = messagesByThreadID[threadID].filter(
      message => {
        const { id } = message;
        invariant(id, 'Thick thread RawMessageInfos should always have ID');
        const messageNotifyType = messagesNotifyTypes[id];
        return (
          message.creatorID !== viewerID &&
          (messageNotifyType === messageNotifyTypes.SET_UNREAD ||
            messageNotifyType === messageNotifyTypes.NOTIF_AND_SET_UNREAD)
        );
      },
    );
    if (messagesAffectingUnreadStatus.length === 0) {
      continue;
    }
    // We take the most recent timestamp to make sure that
    // change_thread_read_status operation older
    // than it won't flip the status to read.
    const time = Math.max(
      ...messagesAffectingUnreadStatus.map(message => message.time),
    );
    invariant(threadInfo.timestamps, 'Thread should have timestamps');

    if (threadInfo.timestamps.currentUser.unread < time) {
      newUpdateInfos.push({
        type: updateTypes.UPDATE_THREAD_READ_STATUS,
        id: uuid.v4(),
        time,
        threadID: threadInfo.id,
        unread: true,
      });
    }
  }

  return newUpdateInfos;
}

function useSendDMOperationUtils(): $ReadOnly<{
  ...ProcessDMOperationUtilities,
  viewerID: ?string,
}> {
  const fetchMessage = useGetLatestMessageEdit();
  const rawThreadInfos = useSelector(thickRawThreadInfosSelector);
  const threadInfos = useSelector(threadInfoSelector);
  const entryInfos = useSelector(state => state.entryStore.entryInfos);
  const userInfos = useSelector(state => state.userStore.userInfos);
  const findUserIdentities = useFindUserIdentities();
  const loggedInUserInfo = useLoggedInUserInfo();
  const viewerID = loggedInUserInfo?.id;

  const ensCache = React.useContext(ENSCacheContext);
  const getENSNames = ensCache?.getENSNames;

  const neynarClientContext = React.useContext(NeynarClientContext);
  const getFCNames = neynarClientContext?.getFCNames;

  const markdownRules = React.useMemo(
    () => getConfig().getDefaultTextMessageRules({}).simpleMarkdownRules,
    [],
  );

  return React.useMemo(
    () => ({
      viewerID,
      fetchMessage,
      rawThreadInfos,
      threadInfos,
      entryInfos,
      userInfos,
      findUserIdentities,
      getENSNames,
      getFCNames,
      markdownRules,
    }),
    [
      viewerID,
      fetchMessage,
      rawThreadInfos,
      threadInfos,
      entryInfos,
      userInfos,
      findUserIdentities,
      getENSNames,
      getFCNames,
      markdownRules,
    ],
  );
}

function useGenerateP2PMessageToOwnDevices(): (
  plaintext: string,
) => Promise<$ReadOnlyArray<OutboundP2PMessage>> {
  const allPeerUserIDAndDeviceIDs = useSelector(getAllPeerUserIDAndDeviceIDs);
  const identityContext = React.useContext(IdentityClientContext);
  invariant(identityContext, 'Identity context should be set');
  const { getAuthMetadata } = identityContext;

  return React.useCallback(
    async (plaintext: string) => {
      const { deviceID, userID } = await getAuthMetadata();

      const targetPeers = allPeerUserIDAndDeviceIDs
        .filter(peer => peer.userID === userID)
        .filter(peer => peer.deviceID !== deviceID);

      return generateMessagesToPeers(plaintext, targetPeers, true);
    },
    [allPeerUserIDAndDeviceIDs, getAuthMetadata],
  );
}

export {
  useCreateMessagesToPeersFromDMOp,
  useAddDMThreadMembers,
  getThreadUpdatesForNewMessages,
  useSendDMOperationUtils,
  useGenerateP2PMessageToOwnDevices,
};
