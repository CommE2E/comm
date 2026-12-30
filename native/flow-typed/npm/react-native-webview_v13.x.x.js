// @flow

declare module 'react-native-webview' {
  import * as React from 'react';

  declare type ViewStyleProp =
    | null
    | void
    | false
    | ''
    | { ... }
    | $ReadOnlyArray<ViewStyleProp>;

  declare export type WebViewMessageEvent = {
    +nativeEvent: { +data: string, ... },
    ...
  };
  declare type WebViewProps = {
    +source: { +html: string, ... } | { +uri: string, ... },
    +style?: ViewStyleProp,
    +containerStyle?: ViewStyleProp,
    +incognito?: boolean,
    +originWhitelist?: $ReadOnlyArray<string>,
    +onMessage?: (event: WebViewMessageEvent) => mixed,
    +onLoad?: () => mixed,
  };
  declare export default class WebView extends React.Component<WebViewProps> {
    injectJavaScript(script: string): void;
  }
}
