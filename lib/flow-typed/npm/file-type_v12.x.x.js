// @flow

declare module 'file-type' {
  declare module.exports: (
    data: Uint8Array | Buffer | ArrayBuffer,
  ) => { +ext: string, +mime: string } | void;
}
