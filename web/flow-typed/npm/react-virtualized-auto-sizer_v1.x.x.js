// @flow

declare module 'react-virtualized-auto-sizer' {
  declare type VerticalSize = { +height: number, +scaledHeight: number };
  declare type HorizontalSize = { +width: number, +scaledWidth: number };
  declare type Size = { ...VerticalSize, ...HorizontalSize };

  declare type Props =
    | {
        +disableWidth: true,
        +disableHeight?: false,
        +children: VerticalSize => React.Node,
        ...
      }
    | {
        +disableWidth?: false,
        +disableHeight: true,
        +children: HorizontalSize => React.Node,
        ...
      }
    | {
        +disableWidth?: false,
        +disableHeight?: false,
        +children: Size => React.Node,
        ...
      };
  declare export default React.ComponentType<Props>;
}
