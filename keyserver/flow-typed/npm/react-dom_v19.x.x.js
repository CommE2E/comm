// @flow

declare module 'react-dom/server' {
  import type { Node } from 'react';

  declare type PipeableStream = {
    +pipe: <T: stream$Writable>(destination: T) => T,
    +abort: (reason?: mixed) => void,
  };

  declare module.exports: {
    +renderToPipeableStream: (
      children: Node,
      options?: {
        +onAllReady?: () => void,
        +onError?: (error: mixed) => void,
      },
    ) => PipeableStream,
    ...
  };
}
