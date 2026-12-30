// @flow

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Client } from 'reactotron-react-native';

import { getDevServerHostname } from './utils/url-utils.js';

let reactotron: ?Client = null;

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
