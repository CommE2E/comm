// @flow

declare module 'react-feather' {
  declare export type Icon = React.ComponentType<{
    +className?: string,
    +color?: string,
    +size?: string | number,
    +onClick?: (SyntheticMouseEvent<Element>) => mixed,
    ...
  }>;

  declare export var AlertCircle: Icon;
  declare export var CheckCircle: Icon;
  declare export var ChevronRight: Icon;
  declare export var ChevronsLeft: Icon;
  declare export var Circle: Icon;
  declare export var CornerDownRight: Icon;
  declare export var XCircle: Icon;
}
