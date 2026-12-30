// @flow

declare module 'util-inspect' {
  declare module.exports: (
    value: mixed,
    options?: { +depth?: number },
  ) => string;
}
