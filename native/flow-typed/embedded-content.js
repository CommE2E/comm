// @flow

declare module 'react-native-video' {
  import * as React from 'react';

  declare export type OnProgressData = {
    +currentTime: number,
    +playableDuration: number,
    +seekableDuration: number,
  };
  declare export type VideoRef = {
    +seek: (time: number, tolerance?: number) => void,
    ...
  };
  declare type VideoProps = {
    +source: { +uri: string, ... },
    +repeat?: boolean,
    +muted?: boolean,
    +disableFocus?: boolean,
    +paused?: boolean,
    +style?: NativeViewStyle,
    +resizeMode?: 'contain' | 'cover' | 'stretch' | 'none',
    +onEnd?: () => mixed,
    +onReadyForDisplay?: () => mixed,
    +onProgress?: (event: OnProgressData) => mixed,
  };
  declare export default component Video(
    ref: React.RefSetter<VideoRef>,
    ...VideoProps
  );
}

declare module 'react-native-webview' {
  import * as React from 'react';

  declare type WebViewProps = {
    +source: { +html: string, ... } | { +uri: string, ... },
    +style?: NativeViewStyle,
    +containerStyle?: NativeViewStyle,
    +incognito?: boolean,
    +originWhitelist?: $ReadOnlyArray<string>,
    +onMessage?: (event: {
      +nativeEvent: { +data: string, ... },
      ...
    }) => mixed,
    +onLoad?: () => mixed,
  };
  declare export default class WebView extends React.Component<WebViewProps> {
    injectJavaScript(script: string): void;
  }
}

declare module 'rn-emoji-keyboard' {
  import * as React from 'react';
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
    +styles?: { +[string]: { +[string]: NativeViewStyle } },
  }>;
  declare export function useRecentPicksPersistence(config: {
    +initialization: () => Promise<JsonEmoji[]>,
    +onStateChange: (
      nextState: $ReadOnlyArray<JsonEmoji>,
    ) => void | Promise<void>,
  }): void;
}

declare module 'rn-emoji-keyboard/src/assets/emojis.json' {
  import type { JsonEmoji } from 'rn-emoji-keyboard';
  declare module.exports: Array<{ +data: JsonEmoji[], ... }>;
}

declare module 'url-parse-lax' {
  declare module.exports: (input: string) => { +href: string, ... };
}
