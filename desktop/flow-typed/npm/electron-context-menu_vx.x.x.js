// @flow

declare module 'electron-context-menu' {
  declare module.exports: (options?: {
    +showSaveImageAs?: boolean,
    +showSaveVideoAs?: boolean,
  }) => () => void;
}
