// @flow

declare module 'react-native-in-app-message' {
  import * as React from 'react';
  declare type NotificationProps = {
    +hideStatusBar?: boolean,
    +blurType?: 'light' | 'dark' | 'xlight',
    +onPress?: () => void,
    +customComponent?: React.Node,
    +children?: React.Node,
  };
  declare export class Notification extends React.Component<NotificationProps> {
    static show(): void;
    static hide(): void;
  }
}
