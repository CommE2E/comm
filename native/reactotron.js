// @flow

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ReactotronReactNative } from 'reactotron-react-native';
import type { ReactotronReduxPlugin } from 'reactotron-redux';

import { getDevServerHostname } from './utils/url-utils.js';

type ReduxFeatures = ReturnType<ReactotronReduxPlugin>['features'];
let reactotron: ?ReactotronReactNative<ReduxFeatures> = null;

if (__DEV__) {
  const { default: Reactotron } = require('reactotron-react-native');
  const { reactotronRedux } = require('reactotron-redux');
  reactotron = Reactotron.configure({ host: getDevServerHostname() })
    .setAsyncStorageHandler(AsyncStorage)
    .useReactNative()
    .use(reactotronRedux())
    .connect();
}

export default reactotron;
