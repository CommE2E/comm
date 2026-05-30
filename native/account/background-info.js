// @flow

import { Platform } from 'react-native';

const splashBackgroundURI: ?string = Platform.select<?string>({
  ios: 'SplashBackground',
  android: 'splash_background',
  default: null,
});

export { splashBackgroundURI };
