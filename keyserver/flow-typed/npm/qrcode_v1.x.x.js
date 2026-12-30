// @flow

declare module 'qrcode' {
  declare module.exports: {
    +toString: (
      text: string,
      callback: (error: ?Error, encoded?: string) => void,
    ) => void,
    ...
  };
}
