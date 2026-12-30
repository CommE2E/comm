// @flow

declare module 'react-native-video' {
  import * as React from 'react';

  declare type ViewStyleProp =
    | null
    | void
    | false
    | ''
    | { ... }
    | $ReadOnlyArray<ViewStyleProp>;

  declare export type OnProgressData = {
    +currentTime: number,
    +playableDuration: number,
    +seekableDuration: number,
  };
  declare export type VideoRef = {
    +seek: (time: number, tolerance?: number) => void,
    ...
  };
  declare type VideoProps = {
    +source: { +uri: string, ... },
    +repeat?: boolean,
    +muted?: boolean,
    +disableFocus?: boolean,
    +paused?: boolean,
    +style?: ViewStyleProp,
    +resizeMode?: 'contain' | 'cover' | 'stretch' | 'none',
    +onEnd?: () => mixed,
    +onReadyForDisplay?: () => mixed,
    +onProgress?: (event: OnProgressData) => mixed,
  };
  declare export default component Video(
    ref: React.RefSetter<VideoRef>,
    ...VideoProps
  );
}
