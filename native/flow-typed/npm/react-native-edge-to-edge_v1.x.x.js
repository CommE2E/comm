// @flow

declare module 'react-native-edge-to-edge' {
  import * as React from 'react';
  declare export type SystemBarStyle = 'auto' | 'inverted' | 'light' | 'dark';
  declare type SystemBarsProp<T> = T | { +statusBar?: T, +navigationBar?: T };
  declare export var SystemBars: React.ComponentType<{
    +style?: SystemBarsProp<SystemBarStyle>,
    +hidden?: SystemBarsProp<boolean>,
  }>;
}
