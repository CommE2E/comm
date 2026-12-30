// @flow

declare type NativeViewStyle =
  | null
  | void
  | number
  | false
  | ''
  | { ... }
  | $ReadOnlyArray<NativeViewStyle>;

declare module 'react-native-safe-area-context' {
  import * as React from 'react';

  declare type Edge = 'top' | 'left' | 'right' | 'bottom';
  declare type Insets = {
    +top: number,
    +left: number,
    +right: number,
    +bottom: number,
  };
  declare type Frame = {
    +x: number,
    +y: number,
    +width: number,
    +height: number,
  };
  declare type Metrics = { +frame: Frame, +insets: Insets };

  declare export var initialWindowMetrics: Metrics | null;
  declare export function useSafeAreaInsets(): Insets;
  declare export function useSafeArea(): Insets;
  declare export function useSafeAreaFrame(): Frame;
  declare export var SafeAreaProvider: React.ComponentType<{
    +style?: NativeViewStyle,
    +children?: React.Node,
    +initialMetrics?: ?Metrics,
  }>;
  declare export var SafeAreaView: React.ComponentType<{
    +style?: NativeViewStyle,
    +children?: React.Node,
    +edges?: $ReadOnlyArray<Edge>,
    +mode?: 'padding' | 'margin',
  }>;
}

declare module 'react-native-edge-to-edge' {
  import * as React from 'react';
  declare export type SystemBarStyle = 'auto' | 'inverted' | 'light' | 'dark';
  declare type SystemBarsProp<T> = T | { +statusBar?: T, +navigationBar?: T };
  declare export var SystemBars: React.ComponentType<{
    +style?: SystemBarsProp<SystemBarStyle>,
    +hidden?: SystemBarsProp<boolean>,
  }>;
}

declare module 'react-native-screens' {
  declare export function enableScreens(enabled?: boolean): void;
}

declare module 'react-native-keyboard-controller' {
  import * as React from 'react';
  declare export var KeyboardProvider: React.ComponentType<{
    +children?: React.Node,
    ...
  }>;
  declare export var KeyboardAvoidingView: React.ComponentType<{
    +style?: NativeViewStyle,
    +children?: React.Node,
    +behavior?: 'height' | 'position' | 'padding' | 'translate-with-padding',
    +keyboardVerticalOffset?: number,
    +enabled?: boolean,
    ...
  }>;
  declare export var KeyboardAwareScrollView: React.ComponentType<{
    +style?: NativeViewStyle,
    +children?: React.Node,
    +bottomOffset?: number,
    +ScrollViewComponent?: React.ComponentType<{}>,
    ...
  }>;
}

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
    +setKeyboardHeight: (input: KeyboardTextInput, height: number) => void,
    ...
  };
}

declare module '@gorhom/bottom-sheet' {
  import * as React from 'react';
  import type { SharedValue } from 'react-native-reanimated';

  declare type Methods = {
    +snapToIndex: (index: number) => void,
    +close: () => void,
    ...
  };
  declare type Props = {
    +children?: React.Node,
    +snapPoints?: $ReadOnlyArray<number | string>,
    +backgroundStyle?: NativeViewStyle,
    +handleIndicatorStyle?: NativeViewStyle,
    +handleComponent?: ?React.ComponentType<{
      +animatedIndex: SharedValue<number>,
      ...
    }>,
    +backdropComponent?: ?React.ComponentType<{
      +animatedIndex: SharedValue<number>,
      ...
    }>,
    +enablePanDownToClose?: boolean,
    +keyboardBehavior?: 'interactive' | 'extend' | 'fillParent',
    +keyboardBlurBehavior?: 'restore' | 'none',
    +onChange?: (index: number) => mixed,
    ...
  };
  declare export default component BottomSheet(
    ref: React.RefSetter<Methods>,
    ...Props
  );
  declare export function useBottomSheet(): Methods;
  declare export function useBottomSheetModal(): {
    +dismiss: (key?: string) => void,
    ...
  };
  declare export var BottomSheetModalProvider: React.ComponentType<{
    +children: React.Node,
  }>;
  declare export var BottomSheetTextInput: React.ComponentType<{
    +value?: ?string,
    +style?: NativeViewStyle,
    +autoCorrect?: boolean,
    +autoCapitalize?: 'none' | 'words' | 'sentences' | 'characters',
    +autoComplete?: string,
    +keyboardType?: string,
    +keyboardAppearance?: 'light' | 'dark' | 'default',
    +placeholder?: string,
    +placeholderTextColor?: string,
    +returnKeyType?: string,
    +editable?: boolean,
    +onChangeText?: (value: string) => mixed,
    +onFocus?: () => mixed,
    +onBlur?: () => mixed,
    +onSubmitEditing?: () => mixed,
    +secureTextEntry?: boolean,
  }>;
}
