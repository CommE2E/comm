// @flow

declare module 'detect-browser' {
  declare type Detection =
    | {
        +type: 'browser' | 'bot-device' | 'node',
        +name: string,
        +version: string,
        +os: string | null,
        ...
      }
    | {
        +type: 'bot' | 'react-native',
        +name: 'bot' | 'react-native',
        +version: null,
        +os: null,
        ...
      };

  declare export function detect(userAgent?: string): Detection | null;
}
