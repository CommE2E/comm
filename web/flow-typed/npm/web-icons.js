// @flow

type WebIconComponent = React.ComponentType<{
  +className?: string,
  +color?: string,
  +size?: string | number,
  +onClick?: (SyntheticMouseEvent<Element>) => mixed,
  ...
}>;

declare module 'react-feather' {
  declare export var AlertCircle: WebIconComponent;
  declare export var CheckCircle: WebIconComponent;
  declare export var ChevronRight: WebIconComponent;
  declare export var ChevronsLeft: WebIconComponent;
  declare export var Circle: WebIconComponent;
  declare export var CornerDownRight: WebIconComponent;
  declare export var XCircle: WebIconComponent;
}

declare module 'react-icons/fa/index.js' {
  declare export var FaEthereum: WebIconComponent;
}

declare module 'react-icons/io/index.js' {
  declare export var IoIosMore: WebIconComponent;
}
