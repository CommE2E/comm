// @flow

declare module 'expo-constants' {
  declare export default {
    +expoConfig: { +extra?: { +[string]: mixed }, ... } | null,
    ...
  };
}
