// @flow

declare module 'rn-emoji-keyboard' {
  import * as React from 'react';
  declare type ViewStyleProp =
    | null
    | void
    | false
    | ''
    | { ... }
    | $ReadOnlyArray<ViewStyleProp>;

  declare export type EmojiType = {
    +emoji: string,
    +name: string,
    +slug: string,
    +unicode_version: string,
    +toneEnabled: boolean,
    +alreadySelected?: boolean,
  };
  declare export type JsonEmoji = {
    +emoji: string,
    +name: string,
    +v: string,
    +toneEnabled: boolean,
    +keywords?: $ReadOnlyArray<string>,
  };
  declare export var emojisByCategory: Array<{ +data: JsonEmoji[], ... }>;
  declare export default React.ComponentType<{
    +onEmojiSelected: (emoji: EmojiType) => mixed,
    +open: boolean,
    +onClose: () => mixed,
    +enableSearchBar?: boolean,
    +enableSearchAnimation?: boolean,
    +enableRecentlyUsed?: boolean,
    +categoryOrder?: $ReadOnlyArray<string>,
    +selectedEmojis?: $ReadOnlyArray<string>,
    +theme?: { +[string]: string | { +[string]: string } },
    +styles?: { +[string]: { +[string]: ViewStyleProp } },
  }>;
  declare export function useRecentPicksPersistence(config: {
    +initialization: () => Promise<JsonEmoji[]>,
    +onStateChange: (
      nextState: $ReadOnlyArray<JsonEmoji>,
    ) => void | Promise<void>,
  }): void;
}
