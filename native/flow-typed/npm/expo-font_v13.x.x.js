// @flow

declare module 'expo-font' {
  declare export function useFonts(fonts: {
    +[name: string]: number | string,
  }): [boolean, Error | null];
}
