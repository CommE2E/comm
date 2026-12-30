// @flow

declare module '@vingle/bmp-js' {
  declare module.exports: {
    +decode: (
      buffer: Buffer,
      withAlpha?: boolean,
    ) => {
      +width: number,
      +height: number,
      +data: Buffer,
      ...
    },
    ...
  };
}
