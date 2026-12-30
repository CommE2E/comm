// @flow

declare module 'thumbhash' {
  declare export function rgbaToThumbHash(
    width: number,
    height: number,
    rgba: Uint8Array | Uint8ClampedArray,
  ): Uint8Array;

  declare export function thumbHashToDataURL(hash: Uint8Array): string;
}

declare module 'is-svg' {
  declare module.exports: (input: string | Buffer) => boolean;
}

declare module 'exif-js' {
  declare module.exports: {
    getData(file: File, callback: (this: File) => void): boolean,
    getTag(file: File, tag: 'Orientation'): number | void,
    ...
  };
}
