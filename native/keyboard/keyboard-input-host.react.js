// @flow

import invariant from 'invariant';
import * as React from 'react';
import { BackHandler, Platform, StyleSheet } from 'react-native';
import { useKeyboardHandler } from 'react-native-keyboard-controller';
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import type { MediaLibrarySelection } from 'lib/types/media-types.js';
import type { ThreadInfo } from 'lib/types/minimally-encoded-thread-permissions-types.js';

import { KeyboardContext, type KeyboardState } from './keyboard-state.js';
import { getKeyboardHeight } from './keyboard.js';
import { type InputState, InputStateContext } from '../input/input-state.js';
import MediaGalleryKeyboard from '../media/media-gallery-keyboard.react.js';
import { useSelector } from '../redux/redux-utils.js';
import { AnimatedView } from '../types/styles.js';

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

const styles = StyleSheet.create({ panel: { overflow: 'hidden' } });
type HostProps = { +threadID: string };
const ConnectedKeyboardInputHost: React.ComponentType<HostProps> = React.memo(
  function ConnectedKeyboardInputHost({ threadID }: HostProps) {
    const inputState = React.useContext(InputStateContext);
    const keyboardState = React.useContext(KeyboardContext);
    invariant(keyboardState, 'keyboardState should be initialized');
    const { hideMediaGallery, getMediaGalleryThread } = keyboardState;
    const open = getMediaGalleryThread()?.id === threadID;
    const { bottomInset, tabBarHeight } = useSelector(
      state => state.dimensions,
    );
    const height =
      getKeyboardHeight() + (Platform.OS === 'android' ? bottomInset : 0);
    const keyboardHeight = useSharedValue(0);
    const updateKeyboard = (event: { +height: number, ... }) => {
      'worklet';
      keyboardHeight.value = event.height;
    };
    useKeyboardHandler(
      {
        onMove: updateKeyboard,
        onInteractive: updateKeyboard,
        onEnd: updateKeyboard,
      },
      [],
    );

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

    const panelHeight = useSharedValue(0);
    React.useLayoutEffect(() => {
      const target = open ? height : 0;
      panelHeight.value =
        keyboardHeight.value > 0
          ? target
          : withTiming(target, {
              duration: 200,
              easing: Easing.inOut(Easing.ease),
            });
    }, [height, open, panelHeight, keyboardHeight]);
    const panelStyle = useAnimatedStyle(() => {
      const tabHeight = open ? 0 : tabBarHeight + bottomInset;
      return {
        height: Math.max(panelHeight.value, keyboardHeight.value - tabHeight),
      };
    });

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
