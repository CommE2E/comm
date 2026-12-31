// @flow

import * as React from 'react';
import { Alert, Platform, Switch, Text, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

import type { ProfileNavigationProp } from './profile.react.js';
import ToggleReport from './toggle-report.react.js';
import type { NavigationRoute } from '../navigation/route-names.js';
import { CommIOSNotifications } from '../push/ios.js';
import { useStyles } from '../themes/colors.js';

function ShareContactsWithIOS(): React.Node {
  const styles = useStyles(unboundStyles);
  const [enabled, setEnabled] = React.useState<boolean | null>(null);
  const [saving, setSaving] = React.useState(false);
  React.useEffect(() => {
    CommIOSNotifications.getShareContactsWithIOS(setEnabled);
  }, []);

  const onValueChange = React.useCallback(async function save(
    value: boolean,
  ): Promise<void> {
    setEnabled(value);
    setSaving(true);
    try {
      await CommIOSNotifications.setShareContactsWithIOS(value);
    } catch {
      Alert.alert(
        'Could not remove previous suggestions',
        'Sharing is off, but iOS could not remove earlier interactions.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Retry', onPress: () => void save(false) },
        ],
      );
    } finally {
      setSaving(false);
    }
  }, []);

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
