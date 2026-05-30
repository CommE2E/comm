// @flow

import * as React from 'react';
import { KeyboardController } from 'react-native-keyboard-controller';

import type { ThreadInfo } from 'lib/types/minimally-encoded-thread-permissions-types.js';

import KeyboardInputHost from './keyboard-input-host.react.js';
import { KeyboardContext } from './keyboard-state.js';
import {
  addKeyboardDismissListener,
  addKeyboardShowListener,
  removeKeyboardListener,
} from './keyboard.js';

type Props = {
  +children: React.Node,
};
type State = {
  +systemKeyboardShowing: boolean,
  +mediaGalleryOpen: boolean,
  +mediaGalleryThread: ?ThreadInfo,
};
class KeyboardStateContainer extends React.PureComponent<Props, State> {
  state: State = {
    systemKeyboardShowing: false,
    mediaGalleryOpen: false,
    mediaGalleryThread: null,
  };
  keyboardShowListener: ?Object;
  keyboardDismissListener: ?Object;

  keyboardShow: () => void = () => {
    this.setState({ systemKeyboardShowing: true });
  };

  keyboardDismiss: () => void = () => {
    this.setState({
      systemKeyboardShowing: false,
      mediaGalleryOpen: false,
      mediaGalleryThread: null,
    });
  };

  componentDidMount() {
    this.keyboardShowListener = addKeyboardShowListener(this.keyboardShow);
    this.keyboardDismissListener = addKeyboardDismissListener(
      this.keyboardDismiss,
    );
  }

  componentWillUnmount() {
    if (this.keyboardShowListener) {
      removeKeyboardListener(this.keyboardShowListener);
      this.keyboardShowListener = null;
    }
    if (this.keyboardDismissListener) {
      removeKeyboardListener(this.keyboardDismissListener);
      this.keyboardDismissListener = null;
    }
  }

  dismissKeyboard: () => void = () => {
    KeyboardController.dismiss();
    this.hideMediaGallery();
  };

  dismissKeyboardIfShowing: () => boolean = () => {
    if (!this.keyboardShowing) {
      return false;
    }
    this.dismissKeyboard();
    return true;
  };

  get keyboardShowing(): boolean {
    const { systemKeyboardShowing, mediaGalleryOpen } = this.state;
    return systemKeyboardShowing || mediaGalleryOpen;
  }

  showMediaGallery: (thread: ThreadInfo) => void = (thread: ThreadInfo) => {
    this.setState({
      mediaGalleryOpen: true,
      mediaGalleryThread: thread,
    });
  };

  hideMediaGallery: () => void = () => {
    this.setState({
      mediaGalleryOpen: false,
      mediaGalleryThread: null,
    });
  };

  getMediaGalleryThread: () => ?ThreadInfo = () =>
    this.state.mediaGalleryThread;

  render(): React.Node {
    const { systemKeyboardShowing, mediaGalleryOpen } = this.state;
    const {
      keyboardShowing,
      dismissKeyboard,
      dismissKeyboardIfShowing,
      showMediaGallery,
      hideMediaGallery,
      getMediaGalleryThread,
    } = this;
    const keyboardState = {
      keyboardShowing,
      dismissKeyboard,
      dismissKeyboardIfShowing,
      systemKeyboardShowing,
      mediaGalleryOpen,
      showMediaGallery,
      hideMediaGallery,
      getMediaGalleryThread,
    };
    return (
      <KeyboardContext.Provider value={keyboardState}>
        {this.props.children}
        <KeyboardInputHost />
      </KeyboardContext.Provider>
    );
  }
}

export default KeyboardStateContainer;
