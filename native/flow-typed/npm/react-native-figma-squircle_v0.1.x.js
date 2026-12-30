// @flow

declare module 'react-native-figma-squircle' {
  import * as React from 'react';

  declare type ViewStyleProp =
    | null
    | void
    | false
    | ''
    | { ... }
    | $ReadOnlyArray<ViewStyleProp>;

  declare export var SquircleView: React.ComponentType<{
    +style?: ViewStyleProp,
    +children?: React.Node,
    +squircleParams: {
      +cornerRadius?: number,
      +cornerSmoothing?: number,
      +fillColor?: string,
    },
  }>;
}
