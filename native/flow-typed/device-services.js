// @flow

declare module '@react-native-async-storage/async-storage' {
  declare export default {
    +getItem: (key: string) => Promise<string | null>,
    +setItem: (key: string, value: string) => Promise<void>,
    +removeItem: (key: string) => Promise<void>,
    ...
  };
}

declare module '@react-native-clipboard/clipboard' {
  declare export default {
    +setString: (content: string) => void,
    +setImageFromURL: (
      uri: string,
      callback: (success: boolean) => mixed,
    ) => void,
    ...
  };
}

declare module '@react-native-community/netinfo' {
  declare export type NetInfoState = {
    +type:
      | 'none'
      | 'unknown'
      | 'cellular'
      | 'wifi'
      | 'bluetooth'
      | 'ethernet'
      | 'wimax'
      | 'vpn'
      | 'other',
    ...
  };
  declare export default {
    +fetch: () => Promise<NetInfoState>,
    +addEventListener: (listener: (state: NetInfoState) => mixed) => () => void,
    ...
  };
}

declare module 'expo-application' {
  declare export function getInstallReferrerAsync(): Promise<string>;
}

declare module 'expo-constants' {
  declare export default {
    +expoConfig: { +extra?: { +[string]: mixed }, ... } | null,
    ...
  };
}

declare module 'expo-dev-menu' {
  declare export function registerDevMenuItems(
    items: $ReadOnlyArray<{
      +name: string,
      +callback: () => mixed,
      +shouldCollapse?: boolean,
    }>,
  ): Promise<void>;
}

declare module 'expo-font' {
  declare export function useFonts(fonts: {
    +[name: string]: number | string,
  }): [boolean, Error | null];
}

declare module 'expo-splash-screen' {
  declare export function preventAutoHideAsync(): Promise<boolean>;
  declare export function hideAsync(): Promise<void>;
}

declare module 'expo-modules-core' {
  declare export function requireNativeModule<T>(name: string): T;
  declare export var NativeModulesProxy: { +[name: string]: { ... } };
  declare export class EventEmitter {
    constructor(module: { ... }): void;
    addListener<T>(
      eventName: string,
      listener: (event: T) => mixed,
    ): { +remove: () => void, ... };
  }
}
