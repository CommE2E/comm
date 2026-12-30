// @flow

declare module 'geoip-lite' {
  declare module.exports: {
    +lookup: (ip: string) => { +timezone?: string, ... } | null,
    +reloadData: (callback: () => void) => void,
    ...
  };
}
