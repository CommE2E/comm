// @flow

declare module 'react-icomoon' {
  declare export type IconSet = {
    +icons: Array<{
      +properties: { +name: string, +code: number, ... },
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
