// @flow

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
