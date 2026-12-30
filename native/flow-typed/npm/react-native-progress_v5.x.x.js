// @flow

declare module 'react-native-progress' {
  import * as React from 'react';

  declare type ViewStyleProp =
    | null
    | void
    | false
    | ''
    | { ... }
    | $ReadOnlyArray<ViewStyleProp>;

  declare type ProgressProps = {
    +progress?: number,
    +color?: string,
    +style?: ViewStyleProp,
    +indeterminate?: boolean,
    +borderWidth?: number,
    +unfilledColor?: string,
  };
  declare type CircleProps = {
    ...ProgressProps,
    +size?: number,
    +fill?: string,
    +thickness?: number,
    +showsText?: boolean,
    +strokeCap?: 'butt' | 'square' | 'round',
  };
  declare export var Circle: React.ComponentType<CircleProps>;
  declare export var CircleSnail: React.ComponentType<{
    ...Omit<ProgressProps, 'color'>,
    +animating?: boolean,
    +color?: string | $ReadOnlyArray<string>,
    +size?: number,
    +thickness?: number,
    +strokeCap?: 'butt' | 'square' | 'round',
  }>;
  declare export var Pie: React.ComponentType<{
    ...ProgressProps,
    +size?: number,
  }>;
  declare export var Bar: React.ComponentType<{
    ...ProgressProps,
    +height?: number,
    +width?: ?number,
  }>;
}
