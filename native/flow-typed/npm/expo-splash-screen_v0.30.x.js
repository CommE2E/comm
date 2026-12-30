// @flow

declare module 'expo-splash-screen' {
  declare export function preventAutoHideAsync(): Promise<boolean | void>;
  declare export function hideAsync(): Promise<void>;
}
