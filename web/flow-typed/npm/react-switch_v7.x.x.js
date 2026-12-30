// @flow

declare module 'react-switch' {
  declare export default React.ComponentType<{
    +checked: boolean,
    +onChange: (
      checked: boolean,
      event: SyntheticEvent<Element> | MouseEvent,
      id: string | void,
    ) => void,
    +checkedIcon?: React.MixedElement | boolean,
    +uncheckedIcon?: React.MixedElement | boolean,
    +width?: number,
    +height?: number,
    +id?: string,
    ...
  }>;
}
