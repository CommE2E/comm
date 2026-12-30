// @flow

declare module 'react-native-keyboard-controller' {
  import * as React from 'react';
  declare type ViewStyleProp =
    | null
    | void
    | false
    | ''
    | { ... }
    | $ReadOnlyArray<ViewStyleProp>;

  declare export var KeyboardProvider: React.ComponentType<{
    +children?: React.Node,
    ...
  }>;
  declare export var KeyboardAvoidingView: React.ComponentType<{
    +style?: ViewStyleProp,
    +children?: React.Node,
    +behavior?: 'height' | 'position' | 'padding' | 'translate-with-padding',
    +keyboardVerticalOffset?: number,
    +enabled?: boolean,
    ...
  }>;
  declare export var KeyboardAwareScrollView: React.ComponentType<{
    +style?: ViewStyleProp,
    +children?: React.Node,
    +bottomOffset?: number,
    +ScrollViewComponent?: React.ComponentType<{}>,
    ...
  }>;
}
