// @flow

declare module 'react-icons' {
  declare export type IconType = React.ComponentType<{
    +size?: string | number,
    +color?: string,
    +title?: string,
    +className?: string,
    ...
  }>;
}

declare module 'react-icons/fa/index.js' {
  import type { IconType } from 'react-icons';
  declare export var FaEthereum: IconType;
}

declare module 'react-icons/io/index.js' {
  import type { IconType } from 'react-icons';
  declare export var IoIosMore: IconType;
}
