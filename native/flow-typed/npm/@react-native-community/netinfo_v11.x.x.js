// @flow

declare module '@react-native-community/netinfo' {
  declare export type NetInfoState = {
    +type:
      | 'none'
      | 'unknown'
      | 'cellular'
      | 'wifi'
      | 'bluetooth'
      | 'ethernet'
      | 'wimax'
      | 'vpn'
      | 'other',
    ...
  };
  declare export default {
    +fetch: () => Promise<NetInfoState>,
    +addEventListener: (listener: (state: NetInfoState) => mixed) => () => void,
    ...
  };
}
