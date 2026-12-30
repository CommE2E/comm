// @flow

declare module 'react-native-keychain' {
  declare export function getInternetCredentials(
    server: string,
  ): Promise<false | { +username: string, +password: string, ... }>;

  declare export function setInternetCredentials(
    server: string,
    username: string,
    password: string,
  ): Promise<false | { +storage: string, ... }>;

  declare export function resetInternetCredentials(options: {
    +server: string,
  }): Promise<void>;
}
