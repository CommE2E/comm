// @flow

declare module 'react-native-qrcode-svg' {
  import * as React from 'react';
  declare export default React.ComponentType<{
    +value: string,
    +size?: number,
  }>;
}
