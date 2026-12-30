// @flow

declare module 'qrcode.react' {
  declare export var QRCodeSVG: React.ComponentType<{
    +value: string,
    +size?: number,
    +level?: 'L' | 'M' | 'Q' | 'H',
    ...
  }>;
}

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

declare module 'react-virtualized-auto-sizer' {
  declare export default React.ComponentType<{
    +disableWidth: true,
    +children: ({ +height: number, ... }) => React.Node,
    ...
  }>;
}

declare module '@emoji-mart/data' {
  declare export type EmojiMartData = {
    +categories: $ReadOnlyArray<{ +id: string, ... }>,
    +emojis: { +[string]: { +name: string, ... } },
    ...
  };
  declare export default EmojiMartData;
}

declare module '@emoji-mart/react' {
  import type { EmojiMartData } from '@emoji-mart/data';

  declare export default React.ComponentType<{
    +data: EmojiMartData,
    +onEmojiSelect?: ({ +native: string, ... }) => mixed,
    +theme?: 'light' | 'dark' | 'auto',
    +autoFocus?: boolean,
    +perLine?: number,
    ...
  }>;
}
