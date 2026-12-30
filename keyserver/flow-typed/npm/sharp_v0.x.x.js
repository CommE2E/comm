// @flow

declare module 'sharp' {
  declare type Dimensions = { +width: number, +height: number };
  declare type RawInput = { ...Dimensions, +channels: 1 | 2 | 3 | 4 };

  declare class Sharp {
    metadata(): Promise<{ ...Dimensions, +orientation?: number }>;
    rotate(): this;
    resize(
      width: number,
      height: number,
      options: { +fit: 'inside', +withoutEnlargement?: boolean },
    ): this;
    png(): this;
    jpeg(options: { +quality?: number }): this;
    toBuffer(options: {
      +resolveWithObject: true,
    }): Promise<{ +data: Buffer, +info: Dimensions }>;
  }

  declare module.exports: (
    input: Buffer,
    options?: { +raw: RawInput },
  ) => Sharp;
}
