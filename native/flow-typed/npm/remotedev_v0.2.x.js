// @flow

declare module 'remotedev/src/index.js' {
  declare export type Options = {
    +name?: string,
    +hostname?: string,
    +port?: number,
  };
  declare export function connect(options?: Options): {
    +init: (state: mixed, action?: mixed) => void,
    +send: (action: mixed, state: mixed) => void,
    +subscribe: (listener: (message: mixed) => mixed) => () => void,
    +unsubscribe: () => void,
    ...
  };
}
