// @flow

declare module 'lottie-react-native' {
  import * as React from 'react';

  declare type ViewStyleProp =
    | null
    | void
    | false
    | ''
    | { ... }
    | $ReadOnlyArray<ViewStyleProp>;

  declare export default React.ComponentType<{
    +source: number | string | { ... },
    +progress?: number,
    +style?: ViewStyleProp,
    +resizeMode?: 'cover' | 'contain' | 'center',
  }>;
}
