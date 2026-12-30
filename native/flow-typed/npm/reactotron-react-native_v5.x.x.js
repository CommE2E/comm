// @flow

declare module 'reactotron-react-native' {
  import typeof AsyncStorage from '@react-native-async-storage/async-storage';

  declare export type ReactotronReactNative<Features: { ... } = { ... }> = {
    +configure: (options: { +host: string }) => ReactotronReactNative<Features>,
    +setAsyncStorageHandler: (
      storage: AsyncStorage,
    ) => ReactotronReactNative<Features>,
    +useReactNative: () => ReactotronReactNative<Features>,
    +use: <T: { ... }>(
      plugin: (client: ReactotronReactNative<Features>) => {
        +features: T,
        ...
      },
    ) => ReactotronReactNative<Features & T>,
    +connect: () => ReactotronReactNative<Features>,
    ...
  } & Features;
  declare export default ReactotronReactNative<>;
}
