// @flow

declare module 'react-native-keyboard-input' {
  import * as React from 'react';
  declare interface KeyboardTextInput {
    focus(): void;
  }
  declare export var KeyboardAccessoryView: <Item>(props: {
    +kbInputRef?: ?KeyboardTextInput,
    +kbComponent?: ?string,
    +kbInitialProps?: { ... },
    +onItemSelected?: (keyboardName: string, result: Item) => mixed,
    +onKeyboardResigned?: () => mixed,
    +manageScrollView?: boolean,
  }) => React.Node;
  declare export var KeyboardRegistry: {
    +onItemSelected: (name: string, item: { ... }) => void,
    +registerKeyboard: <Props: { ... }>(
      name: string,
      provider: () => React.ComponentType<Props>,
    ) => void,
    ...
  };
  declare export var KeyboardUtils: { +dismiss: () => void, ... };
  declare export var TextInputKeyboardMangerIOS: {
    // Added by patches/react-native-keyboard-input+6.0.1.patch on iOS.
    +setKeyboardHeight: (input: KeyboardTextInput, height: number) => void,
    ...
  };
}
