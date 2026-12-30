// @flow

declare module '@react-native-async-storage/async-storage' {
  declare export default {
    +getItem: (key: string) => Promise<string | null>,
    +setItem: (key: string, value: string) => Promise<void>,
    +removeItem: (key: string) => Promise<void>,
    ...
  };
}
