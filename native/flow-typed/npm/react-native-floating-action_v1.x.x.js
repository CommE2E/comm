// @flow

declare module 'react-native-floating-action' {
  import * as React from 'react';
  declare export var FloatingAction: React.ComponentType<{
    +actions: $ReadOnlyArray<{
      +text: string,
      +name: string,
      +position?: number,
      +icon: React.Node,
    }>,
    +color?: string,
    +overrideWithAction?: boolean,
    +onPressItem?: (name: string) => mixed,
  }>;
}
