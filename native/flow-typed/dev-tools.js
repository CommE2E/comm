// @flow

declare module 'reactotron-react-native' {
  import typeof AsyncStorage from '@react-native-async-storage/async-storage';
  import type { StoreEnhancer } from 'redux';

  declare export type Client = {
    +configure: (options: { +host: string }) => Client,
    +setAsyncStorageHandler: (storage: AsyncStorage) => Client,
    +useReactNative: () => Client,
    +use: (plugin: (client: Client) => { ... }) => Client,
    +connect: () => Client,
    +createEnhancer: <S, A: { +type: mixed, ... }>() => StoreEnhancer<S, A>,
    ...
  };
  declare export default Client;
}

declare module 'reactotron-redux' {
  import type { Client } from 'reactotron-react-native';

  declare export function reactotronRedux(): (client: Client) => { ... };
}

declare module 'remotedev/src/index.js' {
  declare export type Options = {
    +name?: string,
    +hostname?: string,
    +port?: number,
    +suppressConnectErrors?: boolean,
  };
  declare export function connect(options?: Options): {
    +init: (state: mixed, action?: mixed) => void,
    +send: (action: mixed, state: mixed) => void,
    +subscribe: (listener: (message: mixed) => mixed) => () => void,
    +unsubscribe: () => void,
    ...
  };
}

declare module 'remote-redux-devtools/src/index.js' {
  import typeof { compose } from 'redux';
  import type { Options } from 'remotedev/src/index.js';
  declare export function composeWithDevTools(options: {
    ...Options,
    +maxAge?: number,
  }): compose;
}
