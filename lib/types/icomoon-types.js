// @flow

export type IcoMoonConfig = {
  +icons: $ReadOnlyArray<{
    +properties: { +name: string, +code: number, ... },
    +icon: {
      +paths: $ReadOnlyArray<string>,
      +attrs?: $ReadOnlyArray<{ ... }>,
      +width?: number,
      ...
    },
    ...
  }>,
  ...
};
