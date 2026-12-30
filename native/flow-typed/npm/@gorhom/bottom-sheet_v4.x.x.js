// @flow

declare module '@gorhom/bottom-sheet' {
  import * as React from 'react';
  import type { SharedValue } from 'react-native-reanimated';

  declare type ViewStyleProp =
    | null
    | void
    | false
    | ''
    | { ... }
    | $ReadOnlyArray<ViewStyleProp>;

  declare type Methods = {
    +snapToIndex: (index: number) => void,
    +close: () => void,
    ...
  };
  declare type Props = {
    +children?: React.Node,
    +snapPoints?: $ReadOnlyArray<number | string>,
    +backgroundStyle?: ViewStyleProp,
    +handleIndicatorStyle?: ViewStyleProp,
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
    +style?: ViewStyleProp,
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
