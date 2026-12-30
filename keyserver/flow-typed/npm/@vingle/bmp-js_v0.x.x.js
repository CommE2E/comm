// @flow

declare module '@vingle/bmp-js' {
  declare module.exports: {
    +decode: (
      buffer: Buffer,
      toRGBA?: boolean,
    ) => {
      +width: number,
      +height: number,
      +data: Buffer,
      ...
    },
    ...
  };
}
