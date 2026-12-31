// @flow

import * as React from 'react';
import { Alert, Platform, Switch, Text, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useStore } from 'react-redux';

import { setSyncedMetadataEntryActionType } from 'lib/actions/synced-metadata-actions.js';
import { getOwnPeerDevices, isLoggedIn } from 'lib/selectors/user-selectors.js';
import { useGenerateP2PMessageToOwnDevices } from 'lib/shared/dm-ops/dm-op-utils.js';
import {
  getIOSContactSharing,
  getIOSContactSharingUpdate,
} from 'lib/shared/ios-contact-sharing.js';
import {
  type SetIOSContactSharingMessage,
  userActionsP2PMessageTypes,
} from 'lib/types/tunnelbroker/user-actions-peer-to-peer-message-types.js';
import { isOwnAppDevice } from 'lib/utils/device-list-utils.js';
import { useDispatch, useSelector } from 'lib/utils/redux-utils.js';

import type { ProfileNavigationProp } from './profile.react.js';
import ToggleReport from './toggle-report.react.js';
import type { NavigationRoute } from '../navigation/route-names.js';
import { useIOSContactSharing } from '../push/ios-contact-sharing-handler.react.js';
import type { AppState } from '../redux/state-types.js';
import { useStyles } from '../themes/colors.js';

function ShareContactsWithIOS(): React.Node {
  const styles = useStyles(unboundStyles);
  const enabled = useIOSContactSharing();
  const userID = useSelector(state => state.currentUserInfo?.id);
  const store = useStore<{ +getState: () => AppState }>();
  const dispatch = useDispatch();
  const generateMessages = useGenerateP2PMessageToOwnDevices();
  const [saving, setSaving] = React.useState(false);

  const onValueChange = React.useCallback(
    async (value: boolean) => {
      if (!userID || enabled === null || saving) {
        return;
      }
      setSaving(true);
      try {
        const { syncedMetadata } = store.getState().syncedMetadataStore;
        const current = getIOSContactSharing(syncedMetadata);
        const preference = {
          enabled: value,
          updatedAt: Math.max(Date.now(), current.updatedAt + 1),
        };
        const message: SetIOSContactSharingMessage = {
          type: userActionsP2PMessageTypes.SET_IOS_CONTACT_SHARING,
          preference,
        };
        const messages = await generateMessages(JSON.stringify(message));
        const state = store.getState();
        if (!isLoggedIn(state) || state.currentUserInfo?.id !== userID) {
          return;
        }
        // A newer peer update may have arrived while preparing the messages.
        const entry = getIOSContactSharingUpdate(
          state.syncedMetadataStore.syncedMetadata,
          preference,
        );
        if (!entry) {
          return;
        }
        const devices = getOwnPeerDevices(state);
        const outboundP2PMessages = messages.filter(
          ({ deviceID, userID: recipientID }) =>
            isOwnAppDevice({ deviceID, userID: recipientID }, userID, devices),
        );
        dispatch({
          type: setSyncedMetadataEntryActionType,
          payload: { ...entry, outboundP2PMessages },
        });
      } catch {
        Alert.alert('Could not update contact sharing', 'Please try again.');
      } finally {
        setSaving(false);
      }
    },
    [dispatch, enabled, generateMessages, saving, store, userID],
  );

  return (
    <>
      <Text style={styles.header}>SIRI &amp; SUGGESTIONS</Text>
      <View style={styles.section}>
        <View style={styles.submenuButton}>
          <Text style={styles.submenuText}>Share Contacts with iOS</Text>
          <Switch
            accessibilityLabel="Share Contacts with iOS"
            disabled={enabled === null || saving}
            value={enabled ?? false}
            onValueChange={onValueChange}
          />
        </View>
      </View>
    </>
  );
}

type Props = {
  +navigation: ProfileNavigationProp<'PrivacyPreferences'>,
  +route: NavigationRoute<'PrivacyPreferences'>,
};
// eslint-disable-next-line no-unused-vars
function PrivacyPreferences(props: Props): React.Node {
  const styles = useStyles(unboundStyles);

  return (
    <ScrollView
      contentContainerStyle={styles.scrollViewContentContainer}
      style={styles.scrollView}
    >
      {Platform.OS === 'ios' ? <ShareContactsWithIOS /> : null}
      <Text style={styles.header}>REPORTS</Text>
      <View style={styles.section}>
        <View style={styles.submenuButton}>
          <Text style={styles.submenuText}>Toggle crash reports</Text>
          <ToggleReport reportType="crashReports" />
        </View>

        <View style={styles.submenuButton}>
          <Text style={styles.submenuText}>Toggle media reports</Text>
          <ToggleReport reportType="mediaReports" />
        </View>

        <View style={styles.submenuButton}>
          <Text style={styles.submenuText}>Toggle inconsistency reports</Text>
          <ToggleReport reportType="inconsistencyReports" />
        </View>
      </View>
    </ScrollView>
  );
}

const unboundStyles = {
  scrollView: {
    backgroundColor: 'panelBackground',
  },
  scrollViewContentContainer: {
    paddingTop: 24,
  },
  section: {
    backgroundColor: 'panelForeground',
    borderBottomWidth: 1,
    borderColor: 'panelForegroundBorder',
    borderTopWidth: 1,
    marginBottom: 24,
    marginVertical: 2,
  },
  header: {
    color: 'panelBackgroundLabel',
    fontSize: 12,
    fontWeight: '400',
    paddingBottom: 3,
    paddingHorizontal: 24,
  },
  submenuButton: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 10,
    alignItems: 'center',
  },
  submenuText: {
    color: 'panelForegroundLabel',
    flex: 1,
    fontSize: 16,
  },
};

export default PrivacyPreferences;
