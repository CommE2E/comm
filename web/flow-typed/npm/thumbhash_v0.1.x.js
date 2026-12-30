// @flow

declare module 'thumbhash' {
  declare export function rgbaToThumbHash(
    width: number,
    height: number,
    rgba: $ArrayLike<number>,
  ): Uint8Array;

  declare export function thumbHashToDataURL(hash: $ArrayLike<number>): string;
}
