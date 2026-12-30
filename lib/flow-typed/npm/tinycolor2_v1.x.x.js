// @flow

declare module 'tinycolor2' {
  declare class Color {
    isDark(): boolean;
    lighten(amount?: number): Color;
    darken(amount?: number): Color;
    toString(format?: string): string;
    toHsv(): { h: number, s: number, v: number, a: number };
  }
  declare type ColorInput = string | Color;
  declare module.exports: ((color?: ?ColorInput) => Color) & {
    equals: (first: ?ColorInput, second: ?ColorInput) => boolean,
  };
}
