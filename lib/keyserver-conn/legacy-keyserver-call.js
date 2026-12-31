// @flow

import * as React from 'react';

import { useCallKeyserverEndpointContext } from './call-keyserver-endpoint-provider.react.js';
import type { SingleKeyserverActionFunc } from './keyserver-conn-types.js';
import { authoritativeKeyserverID } from '../utils/authoritative-keyserver.js';

function useLegacyAshoatKeyserverCall<F>(
  serverCall: SingleKeyserverActionFunc<F>,
): F {
  const { getBoundSingleKeyserverActionFunc } =
    useCallKeyserverEndpointContext();

  return React.useMemo(
    () =>
      getBoundSingleKeyserverActionFunc(authoritativeKeyserverID(), serverCall),
    [getBoundSingleKeyserverActionFunc, serverCall],
  );
}

export { useLegacyAshoatKeyserverCall };
