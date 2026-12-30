// @flow

declare module 'expo-modules-core' {
  declare export function requireNativeModule<T>(name: string): T;
  declare export var NativeModulesProxy: { +[name: string]: { ... } };
  declare export type EventSubscription = { +remove: () => void, ... };
  declare export class EventEmitter {
    constructor(module: { ... }): void;
    addListener<T>(
      eventName: string,
      listener: (event: T) => mixed,
    ): EventSubscription;
  }
}
