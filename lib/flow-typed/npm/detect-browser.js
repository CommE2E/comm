// @flow

declare module 'detect-browser' {
  declare export function detect(userAgent?: string): {
    +name: string,
    +os: ?string,
    +version: string,
    ...
  } | null;
}
