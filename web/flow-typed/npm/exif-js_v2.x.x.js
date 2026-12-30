// @flow

declare module 'exif-js' {
  declare module.exports: {
    getData(file: File, callback: (this: File) => void): boolean,
    +getTag: ((file: File, tag: 'Orientation') => number | void) &
      ((file: File, tag: string) => mixed),
    ...
  };
}
