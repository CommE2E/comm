// @flow

import { useNavigation } from '@react-navigation/native';
import * as React from 'react';
import { View, Text, Image, Platform, ActivityIndicator } from 'react-native';
import {
  Easing,
  useSharedValue,
  withTiming,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePersistedStateLoaded } from 'lib/selectors/app-state-selectors.js';
import { useTunnelbroker } from 'lib/tunnelbroker/tunnelbroker-context.js';

import { splashBackgroundURI } from './background-info.js';
import LoggedOutStaffInfo from './logged-out-staff-info.react.js';
import PromptButton from './prompt-button.react.js';
import ConnectedStatusBar from '../connected-status-bar.react.js';
import type { RootNavigationProp } from '../navigation/root-navigator.react.js';
import {
  type NavigationRoute,
  AuthRouteName,
  QRCodeScreenRouteName,
} from '../navigation/route-names.js';
import { useSelector } from '../redux/redux-utils.js';
import { derivedDimensionsInfoSelector } from '../selectors/dimensions-selectors.js';
import { splashStyleSelector } from '../splash.js';
import { useStyles } from '../themes/colors.js';
import { AnimatedView } from '../types/styles.js';

const safeAreaEdges = ['top', 'bottom'];

const timingConfig = {
  duration: 250,
  easing: Easing.out(Easing.ease),
};

const unboundStyles = {
  animationContainer: {
    flex: 1,
  },
  buttonContainer: {
    bottom: 0,
    left: 0,
    marginLeft: 26,
    marginRight: 26,
    paddingBottom: 20,
    position: 'absolute',
    right: 0,
  },
  signInButtons: {
    flexDirection: 'row',
  },
  container: {
    backgroundColor: 'transparent',
    flex: 1,
  },
  header: {
    color: 'white',
    fontFamily: Platform.OS === 'ios' ? 'IBMPlexSans' : 'IBMPlexSans-Medium',
    fontSize: 56,
    fontWeight: '500',
    lineHeight: 66,
    textAlign: 'center',
  },
  loadingIndicator: {
    paddingTop: 15,
  },
  modalBackground: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
};

const backgroundSource = { uri: splashBackgroundURI };

type Props = {
  +navigation: RootNavigationProp<'LoggedOutModal'>,
  +route: NavigationRoute<'LoggedOutModal'>,
};
function LoggedOutModal(): React.Node {
  const { socketState } = useTunnelbroker();
  const persistedStateLoaded = usePersistedStateLoaded();
  const canStartAuth = !socketState.isAuthorized && persistedStateLoaded;
  const [loadingComplete, setLoadingComplete] = React.useState(canStartAuth);
  const buttonOpacity = useSharedValue(canStartAuth ? 1 : 0);

  React.useEffect(() => {
    if (!loadingComplete && canStartAuth) {
      setLoadingComplete(true);
      buttonOpacity.value = withTiming(1, {
        easing: Easing.out(Easing.ease),
      });
    }
  }, [loadingComplete, canStartAuth, buttonOpacity]);

  const { navigate } = useNavigation();
  const onPressQRCodeSignIn = React.useCallback(() => {
    navigate(AuthRouteName, {
      screen: QRCodeScreenRouteName,
    });
  }, [navigate]);

  const onPressNewRegister = React.useCallback(() => {
    navigate(AuthRouteName);
  }, [navigate]);

  const styles = useStyles(unboundStyles);
  const buttonsViewOpacity = useAnimatedStyle(() => ({
    opacity: buttonOpacity.value,
  }));
  const buttonsViewStyle = React.useMemo(
    () => [styles.buttonContainer, buttonsViewOpacity],
    [styles.buttonContainer, buttonsViewOpacity],
  );

  const { height, topInset } = useSelector(derivedDimensionsInfoSelector);
  const paddingTop =
    Math.max(height - unboundStyles.header.lineHeight, 0) / 2 - topInset;
  const paddingTopStyle = useAnimatedStyle(() => ({
    paddingTop: loadingComplete
      ? withTiming(paddingTop, timingConfig)
      : paddingTop,
  }));
  const animatedContentStyle = React.useMemo(
    () => [styles.animationContainer, paddingTopStyle],
    [styles.animationContainer, paddingTopStyle],
  );

  const splashStyle = useSelector(splashStyleSelector);
  const backgroundStyle = React.useMemo(
    () => [styles.modalBackground, splashStyle],
    [styles.modalBackground, splashStyle],
  );

  return (
    <>
      <ConnectedStatusBar barStyle="light" />
      <Image source={backgroundSource} style={backgroundStyle} />
      <SafeAreaView style={styles.container} edges={safeAreaEdges}>
        <AnimatedView style={animatedContentStyle}>
          <Text style={styles.header}>Comm</Text>
          {!loadingComplete && (
            <ActivityIndicator
              color="white"
              size="large"
              style={styles.loadingIndicator}
            />
          )}
        </AnimatedView>
        {loadingComplete && (
          <AnimatedView style={buttonsViewStyle}>
            <LoggedOutStaffInfo />
            <View style={styles.signInButtons}>
              <PromptButton
                text="Sign in"
                onPress={onPressQRCodeSignIn}
                variant="enabled"
              />
            </View>
            <PromptButton
              text="Register"
              onPress={onPressNewRegister}
              variant="enabled"
            />
          </AnimatedView>
        )}
      </SafeAreaView>
    </>
  );
}

const MemoizedLoggedOutModal: React.ComponentType<Props> =
  React.memo(LoggedOutModal);

export default MemoizedLoggedOutModal;
