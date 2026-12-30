// @flow

declare module '@fortawesome/fontawesome-svg-core' {
  declare export type SizeProp =
    | 'xs'
    | 'sm'
    | 'lg'
    | '1x'
    | '2x'
    | '3x'
    | '4x'
    | '5x'
    | '6x'
    | '7x'
    | '8x'
    | '9x'
    | '10x';

  declare export var config: { autoAddCss: boolean, ... };
}
