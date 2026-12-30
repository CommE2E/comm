// @flow

declare module 'internal-ip' {
  declare module.exports: {
    +v4: { +sync: () => string | null, ... },
    ...
  };
}
