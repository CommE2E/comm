// @flow

declare module 'react-native-safe-area-context' {
  import * as React from 'react';

  declare type ViewStyleProp =
    | null
    | void
    | false
    | ''
    | { ... }
    | $ReadOnlyArray<ViewStyleProp>;

  declare export type Edge = 'top' | 'left' | 'right' | 'bottom';
  declare export type EdgeInsets = {
    +top: number,
    +left: number,
    +right: number,
    +bottom: number,
  };
  declare export type Rect = {
    +x: number,
    +y: number,
    +width: number,
    +height: number,
  };
  declare export type Metrics = { +frame: Rect, +insets: EdgeInsets };

  declare export var initialWindowMetrics: Metrics | null;
  declare export function useSafeAreaInsets(): EdgeInsets;
  declare export function useSafeArea(): EdgeInsets;
  declare export function useSafeAreaFrame(): Rect;
  declare export var SafeAreaProvider: React.ComponentType<{
    +style?: ViewStyleProp,
    +children?: React.Node,
    +initialMetrics?: ?Metrics,
  }>;
  declare export var SafeAreaView: React.ComponentType<{
    +style?: ViewStyleProp,
    +children?: React.Node,
    +edges?: $ReadOnlyArray<Edge>,
    +mode?: 'padding' | 'margin',
  }>;
}
