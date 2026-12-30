// @flow

declare module 'file-type' {
  declare module.exports: (
    data: Uint8Array | Buffer | ArrayBuffer,
  ) => { +ext: string, +mime: string } | void;
}

declare module 'brotli/decompress.js' {
  declare module.exports: (input: Uint8Array) => Uint8Array;
}

declare module 'fast-json-stable-stringify' {
  declare module.exports: (value: mixed) => string;
}

declare module 'just-clone' {
  declare module.exports: <T>(value: T) => T;
}
