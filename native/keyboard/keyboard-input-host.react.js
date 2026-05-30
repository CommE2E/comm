// @flow

import invariant from 'invariant';
import * as React from 'react';
import { BackHandler, Platform, StyleSheet } from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import {
  Easing,
  useAnimatedStyle,
  type SharedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import type { MediaLibrarySelection } from 'lib/types/media-types.js';
import type { ThreadInfo } from 'lib/types/minimally-encoded-thread-permissions-types.js';

import { KeyboardContext, type KeyboardState } from './keyboard-state.js';
import { getKeyboardHeight } from './keyboard.js';
import { type InputState, InputStateContext } from '../input/input-state.js';
import MediaGalleryKeyboard from '../media/media-gallery-keyboard.react.js';
import { tabBarAnimationDuration } from '../navigation/tab-bar.react.js';
import { useSelector } from '../redux/redux-utils.js';
import { AnimatedView, type AnimatedViewStyle } from '../types/styles.js';

type Props = {
  +height: number,
  // withKeyboardState
  +keyboardState: KeyboardState,
  // withInputState
  +inputState: ?InputState,
};
class KeyboardInputHost extends React.PureComponent<Props> {
  render(): React.Node {
    return (
      <MediaGalleryKeyboard
        height={this.props.height}
        threadInfo={this.props.keyboardState.getMediaGalleryThread()}
        onItemSelected={this.onMediaGalleryItemSelected}
      />
    );
  }

  onMediaGalleryItemSelected = async (result: {
    +selections: $ReadOnlyArray<MediaLibrarySelection>,
    +threadInfo: ?ThreadInfo,
  }) => {
    const { keyboardState } = this.props;
    keyboardState.dismissKeyboard();

    const { selections, threadInfo: mediaGalleryThread } = result;
    if (!mediaGalleryThread) {
      return;
    }

    const { inputState } = this.props;
    invariant(
      inputState,
      'inputState should be set in onMediaGalleryItemSelected',
    );
    await inputState.sendMultimediaMessage(selections, mediaGalleryThread);
  };
}

const styles = StyleSheet.create({
  panel: {
    bottom: 0,
    left: 0,
    overflow: 'hidden',
    position: 'absolute',
    right: 0,
  },
});

export function useGalleryLayout(): {
  +panelHeight: SharedValue<number>,
  +chatStyle: AnimatedViewStyle,
} {
  const panelHeight = useSharedValue(0);
  const { height: keyboardOffset } = useReanimatedKeyboardAnimation();
  const chatStyle = useAnimatedStyle(() => {
    // KeyboardAvoidingView already translates the chat for the keyboard.
    // Its offset is negative, so only lift by the uncovered gallery height.
    const extra = panelHeight.value
      ? Math.max(0, panelHeight.value + keyboardOffset.value)
      : 0;
    return { flex: 1, paddingTop: extra, transform: [{ translateY: -extra }] };
  });
  return { panelHeight, chatStyle };
}

type HostProps = {
  +threadID: string | null,
  +panelHeight: SharedValue<number>,
};
const ConnectedKeyboardInputHost: React.ComponentType<HostProps> = React.memo(
  function ConnectedKeyboardInputHost({ threadID, panelHeight }: HostProps) {
    const inputState = React.useContext(InputStateContext);
    const keyboardState = React.useContext(KeyboardContext);
    invariant(keyboardState, 'keyboardState should be initialized');
    const { hideMediaGallery, getMediaGalleryThread } = keyboardState;
    const open = getMediaGalleryThread()?.id === threadID;
    const bottomInset = useSelector(state => state.dimensions.bottomInset);
    const height =
      getKeyboardHeight() + (Platform.OS === 'android' ? bottomInset : 0);

    React.useEffect(
      () => () => {
        if (getMediaGalleryThread()?.id === threadID) {
          hideMediaGallery();
        }
      },
      [getMediaGalleryThread, hideMediaGallery, threadID],
    );

    React.useEffect(() => {
      if (!open || Platform.OS !== 'android') {
        return undefined;
      }
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          hideMediaGallery();
          return true;
        },
      );
      return () => subscription.remove();
    }, [open, hideMediaGallery]);

    const { systemKeyboardShowing } = keyboardState;
    React.useLayoutEffect(() => {
      const target = open ? height : 0;
      panelHeight.value = systemKeyboardShowing
        ? target
        : withTiming(target, {
            duration: tabBarAnimationDuration,
            easing: Easing.inOut(Easing.ease),
          });
    }, [height, open, panelHeight, systemKeyboardShowing]);
    const panelStyle = useAnimatedStyle(() => ({ height: panelHeight.value }));

    return (
      <AnimatedView style={[styles.panel, panelStyle]}>
        {open ? (
          <KeyboardInputHost
            height={height}
            keyboardState={keyboardState}
            inputState={inputState}
          />
        ) : null}
      </AnimatedView>
    );
  },
);

export default ConnectedKeyboardInputHost;
