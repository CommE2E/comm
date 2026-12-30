// @flow

declare module 'react-dom/client' {
  declare export function hydrateRoot(
    container: Element | Document,
    children: React.Node,
  ): {
    render(children: React.Node): void,
    unmount(): void,
    ...
  };
}

declare module 'react-dom/server' {
  import type { Node } from 'react';

  declare type PipeableStream = {
    +pipe: <T: stream$Writable>(destination: T) => T,
    +abort: (reason?: mixed) => void,
  };

  declare type ServerErrorInfo = { +componentStack?: string };

  declare module.exports: {
    +renderToPipeableStream: (
      children: Node,
      options?: {
        +onAllReady?: () => void,
        +onError?: (error: mixed, info: ServerErrorInfo) => ?string,
      },
    ) => PipeableStream,
    ...
  };
}
