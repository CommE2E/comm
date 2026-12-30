// @flow

import * as React from 'react';
import { SystemBars, type SystemBarStyle } from 'react-native-edge-to-edge';

import { useSelector } from './redux/redux-utils.js';

type Props = {
  +barStyle?: SystemBarStyle,
  +hidden?: boolean,
};
export default function ConnectedStatusBar(props: Props): React.Node {
  const activeTheme = useSelector(state => state.globalThemeInfo.activeTheme);
  const { barStyle: inBarStyle, ...statusBarProps } = props;

  let barStyle = inBarStyle;
  if (!barStyle) {
    if (activeTheme === 'light') {
      barStyle = 'dark';
    } else {
      barStyle = 'light';
    }
  }

  return <SystemBars {...statusBarProps} style={barStyle} />;
}
