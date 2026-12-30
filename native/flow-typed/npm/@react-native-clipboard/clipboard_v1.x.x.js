// @flow

declare module '@react-native-clipboard/clipboard' {
  declare export default {
    +setString: (content: string) => void,
    // Added by patches/@react-native-clipboard+clipboard+1.11.1.patch on iOS.
    +setImageFromURL: (
      uri: string,
      callback: (success: boolean) => mixed,
    ) => void,
    ...
  };
}
