// @flow

import invariant from 'invariant';
import * as React from 'react';
import {
  BackHandler,
  Platform,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { OverKeyboardView } from 'react-native-keyboard-controller';

import type { MediaLibrarySelection } from 'lib/types/media-types.js';
import type { ThreadInfo } from 'lib/types/minimally-encoded-thread-permissions-types.js';

import { KeyboardContext, type KeyboardState } from './keyboard-state.js';
import { type InputState, InputStateContext } from '../input/input-state.js';
import MediaGalleryKeyboard from '../media/media-gallery-keyboard.react.js';
import { activeMessageListSelector } from '../navigation/nav-selectors.js';
import { NavContext } from '../navigation/navigation-context.js';

type Props = {
  // Redux state
  +activeMessageList: ?string,
  // withKeyboardState
  +keyboardState: KeyboardState,
  // withInputState
  +inputState: ?InputState,
};
class KeyboardInputHost extends React.PureComponent<Props> {
  componentDidUpdate(prevProps: Props) {
    if (
      prevProps.activeMessageList &&
      this.props.activeMessageList !== prevProps.activeMessageList
    ) {
      this.hideMediaGallery();
    }
  }

  static mediaGalleryOpen(props: Props): boolean {
    const { keyboardState } = props;
    return !!(keyboardState && keyboardState.mediaGalleryOpen);
  }

  render(): React.Node {
    const mediaGalleryOpen = KeyboardInputHost.mediaGalleryOpen(this.props);
    const mediaGallery = mediaGalleryOpen ? (
      <MediaGalleryKeyboard
        threadInfo={this.props.keyboardState.getMediaGalleryThread()}
        onItemSelected={this.onMediaGalleryItemSelected}
      />
    ) : null;
    return (
      <OverKeyboardView visible={mediaGalleryOpen}>
        <TouchableWithoutFeedback
          accessibilityLabel="Close photo gallery"
          accessibilityRole="button"
          onPress={this.props.keyboardState.dismissKeyboard}
        >
          <View style={StyleSheet.absoluteFill} />
        </TouchableWithoutFeedback>
        {mediaGallery}
      </OverKeyboardView>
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

  hideMediaGallery = () => {
    const { keyboardState } = this.props;
    keyboardState.hideMediaGallery();
  };
}

const ConnectedKeyboardInputHost: React.ComponentType<{}> = React.memo(
  function ConnectedKeyboardInputHost() {
    const inputState = React.useContext(InputStateContext);
    const keyboardState = React.useContext(KeyboardContext);
    invariant(keyboardState, 'keyboardState should be initialized');
    const navContext = React.useContext(NavContext);
    const activeMessageList = activeMessageListSelector(navContext);

    const { mediaGalleryOpen, hideMediaGallery } = keyboardState;
    React.useEffect(() => {
      if (!mediaGalleryOpen || Platform.OS !== 'android') {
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
    }, [mediaGalleryOpen, hideMediaGallery]);

    return (
      <KeyboardInputHost
        activeMessageList={activeMessageList}
        keyboardState={keyboardState}
        inputState={inputState}
      />
    );
  },
);

export default ConnectedKeyboardInputHost;
