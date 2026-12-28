// @flow

import { NavigationBar } from '@zoontek/react-native-navigation-bar';
import * as React from 'react';
import { Platform, StatusBar } from 'react-native';

import { useSelector } from './redux/redux-utils.js';

const statusBarStyles = {
  default: 'default',
  light: 'light-content',
  dark: 'dark-content',
} as const;

type Props = {
  +barStyle?: $Keys<typeof statusBarStyles>,
  +animated?: boolean,
  +hidden?: boolean,
};
export default function ConnectedStatusBar(props: Props): React.Node {
  const activeTheme = useSelector(state => state.globalThemeInfo.activeTheme);
  const {
    barStyle = activeTheme === 'light' ? 'dark' : 'light',
    animated = true,
    hidden,
  } = props;

  // KeyboardController uses translucent to account for the top inset.
  return (
    <>
      <StatusBar
        barStyle={statusBarStyles[barStyle]}
        animated={animated}
        hidden={hidden}
        translucent
      />
      {Platform.OS === 'android' && <NavigationBar hidden={hidden} />}
    </>
  );
}
