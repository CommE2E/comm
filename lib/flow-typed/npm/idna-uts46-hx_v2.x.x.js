// @flow

declare module 'idna-uts46-hx' {
  declare module.exports: {
    +toAscii: (
      name: string,
      options?: {
        +transitional?: boolean,
        +useStd3ASCII?: boolean,
      },
    ) => string,
    ...
  };
}
