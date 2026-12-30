// @flow

declare module 'qrcode.react' {
  declare export var QRCodeSVG: React.ComponentType<{
    +value: string,
    +size?: number,
    +level?: 'L' | 'M' | 'Q' | 'H',
    ...
  }>;
}
