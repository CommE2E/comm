// @flow

declare module 'react-circular-progressbar' {
  declare export var CircularProgressbar: React.ComponentType<{
    +value: number,
    +text?: string,
    +background?: boolean,
    +backgroundPadding?: number,
    +className?: string,
    ...
  }>;
}
