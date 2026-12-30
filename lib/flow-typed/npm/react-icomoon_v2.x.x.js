// @flow

declare module 'react-icomoon' {
  declare type IconSet = {
    +icons: $ReadOnlyArray<{
      +properties: { +name: string, ... },
      +icon: {
        +paths: $ReadOnlyArray<string>,
        +attrs?: $ReadOnlyArray<{ ... }>,
        +width?: number | string,
        ...
      },
      ...
    }>,
    ...
  };
  declare module.exports: {
    +default: component(
      iconSet: IconSet,
      icon: string,
      color?: string,
      size?: string | number,
      style?: { ... },
      title?: string,
      className?: string,
      disableFill?: boolean,
      removeInlineStyle?: boolean,
    ),
  };
}
