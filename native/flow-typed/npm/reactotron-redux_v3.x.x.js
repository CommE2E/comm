// @flow

declare module 'reactotron-redux' {
  import type { StoreEnhancer } from 'redux';

  declare export type ReactotronReduxPlugin = (client: { ... }) => {
    +features: {
      +createEnhancer: <S, A: { +type: mixed, ... }>(
        skipSettingStore?: boolean,
      ) => StoreEnhancer<S, A>,
      ...
    },
    ...
  };
  declare export function reactotronRedux(): ReactotronReduxPlugin;
}
