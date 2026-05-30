// @flow

import * as React from 'react';

import { setDataLoadedActionType } from '../actions/client-db-store-actions.js';
import {
  identityLogInActionTypes,
  useIdentityPasswordLogIn,
  useIdentityWalletLogIn,
  useIdentitySecondaryDeviceLogIn,
  logOutActionTypes,
  useIdentityLogOut,
} from '../actions/user-actions.js';
import { useKeyserverAuthWithRetry } from '../keyserver-conn/keyserver-auth.js';
import { logInActionSources } from '../types/account-types.js';
import type { IdentityAuthResult } from '../types/identity-service-types.js';
import { authoritativeKeyserverID } from '../utils/authoritative-keyserver.js';
import { useDispatchActionPromise } from '../utils/redux-promise-utils.js';
import { useSelector, useDispatch } from '../utils/redux-utils.js';
import { waitUntilDatabaseDeleted } from '../utils/wait-until-db-deleted.js';

// We can't just do everything in one async callback, since the server calls
// would get bound to Redux state from before the login. In order to pick up the
// updated CSAT and currentUserInfo from Redux, we break the login into two
// steps.

type CurrentStep =
  | { +step: 'inactive' }
  | {
      +step: 'identity_login_dispatched',
      +resolve: (authResult: IdentityAuthResult) => void,
      +reject: Error => void,
      +authResult: IdentityAuthResult,
    };

const inactiveStep: CurrentStep = { step: 'inactive' };

type LoginFlow = 'restore' | 'secondary_device' | 'legacy';

function useLogIn(
  loginFlow: LoginFlow,
): (
  identityAuthPromise: Promise<IdentityAuthResult>,
) => Promise<IdentityAuthResult> {
  const [currentStep, setCurrentStep] =
    React.useState<CurrentStep>(inactiveStep);

  const returnedFunc = React.useCallback(
    (promise: Promise<IdentityAuthResult>) =>
      new Promise<IdentityAuthResult>(
        // eslint-disable-next-line no-async-promise-executor
        async (resolve, reject) => {
          if (currentStep.step !== 'inactive') {
            return;
          }
          try {
            const authResult = await promise;
            setCurrentStep({
              step: 'identity_login_dispatched',
              resolve,
              reject,
              authResult,
            });
          } catch (e) {
            reject(e);
          }
        },
      ),
    [currentStep],
  );

  const keyserverAuth = useKeyserverAuthWithRetry(authoritativeKeyserverID());

  const isRegisteredOnIdentity = useSelector(
    state =>
      !!state.commServicesAccessToken &&
      !!state.currentUserInfo &&
      !state.currentUserInfo.anonymous,
  );

  // We call identityLogOut in order to reset state if identity auth succeeds
  // but authoritative keyserver auth fails
  let logOutType: 'legacy' | 'primary_device' | 'secondary_device';
  if (loginFlow === 'restore') {
    logOutType = 'primary_device';
  } else if (loginFlow === 'secondary_device') {
    logOutType = 'secondary_device';
  } else {
    logOutType = 'legacy';
  }
  const identityLogOut = useIdentityLogOut(logOutType);

  const registeringOnAuthoritativeKeyserverRef = React.useRef(false);
  const dispatch = useDispatch();
  const dispatchActionPromise = useDispatchActionPromise();
  React.useEffect(() => {
    if (
      !isRegisteredOnIdentity ||
      currentStep.step !== 'identity_login_dispatched' ||
      registeringOnAuthoritativeKeyserverRef.current
    ) {
      return;
    }
    registeringOnAuthoritativeKeyserverRef.current = true;
    const { resolve, reject, authResult } = currentStep;
    void (async () => {
      try {
        await keyserverAuth({
          authActionSource: process.env.BROWSER
            ? logInActionSources.keyserverAuthFromWeb
            : logInActionSources.keyserverAuthFromNative,
          setInProgress: () => {},
          hasBeenCancelled: () => false,
          doNotRegister: false,
        });
        dispatch({
          type: setDataLoadedActionType,
          payload: {
            dataLoaded: true,
          },
        });
        resolve(authResult);
      } catch (e) {
        void dispatchActionPromise(logOutActionTypes, identityLogOut());
        await waitUntilDatabaseDeleted();
        reject(e);
      } finally {
        setCurrentStep(inactiveStep);
        registeringOnAuthoritativeKeyserverRef.current = false;
      }
    })();
  }, [
    currentStep,
    isRegisteredOnIdentity,
    keyserverAuth,
    dispatch,
    dispatchActionPromise,
    identityLogOut,
  ]);

  return returnedFunc;
}

function usePasswordLogIn(): (
  username: string,
  password: string,
) => Promise<IdentityAuthResult> {
  const identityPasswordLogIn = useIdentityPasswordLogIn();
  const dispatchActionPromise = useDispatchActionPromise();
  const identityPasswordAuth = React.useCallback(
    (username: string, password: string) => {
      const promise = identityPasswordLogIn(username, password);
      void dispatchActionPromise(identityLogInActionTypes, promise);
      return promise;
    },
    [identityPasswordLogIn, dispatchActionPromise],
  );

  const logIn = useLogIn('legacy');
  return React.useCallback(
    (username: string, password: string) =>
      logIn(identityPasswordAuth(username, password)),
    [logIn, identityPasswordAuth],
  );
}

function useWalletLogIn(): (
  walletAddress: string,
  siweMessage: string,
  siweSignature: string,
) => Promise<IdentityAuthResult> {
  const identityWalletLogIn = useIdentityWalletLogIn();
  const dispatchActionPromise = useDispatchActionPromise();
  const identityWalletAuth = React.useCallback(
    (walletAddress: string, siweMessage: string, siweSignature: string) => {
      const promise = identityWalletLogIn(
        walletAddress,
        siweMessage,
        siweSignature,
      );
      void dispatchActionPromise(identityLogInActionTypes, promise);
      return promise;
    },
    [identityWalletLogIn, dispatchActionPromise],
  );

  const logIn = useLogIn('legacy');
  return React.useCallback(
    (walletAddress: string, siweMessage: string, siweSignature: string) =>
      logIn(identityWalletAuth(walletAddress, siweMessage, siweSignature)),
    [logIn, identityWalletAuth],
  );
}

function useSecondaryDeviceLogIn(): (
  userID: string,
) => Promise<IdentityAuthResult> {
  const identitySecondaryDeviceLogIn = useIdentitySecondaryDeviceLogIn();
  const dispatchActionPromise = useDispatchActionPromise();
  const identitySecondaryDeviceAuth = React.useCallback(
    (userID: string): Promise<IdentityAuthResult> => {
      const promise = identitySecondaryDeviceLogIn(userID);
      void dispatchActionPromise(identityLogInActionTypes, promise);
      return promise;
    },
    [identitySecondaryDeviceLogIn, dispatchActionPromise],
  );

  const logIn = useLogIn('secondary_device');
  return React.useCallback(
    (userID: string) => logIn(identitySecondaryDeviceAuth(userID)),
    [logIn, identitySecondaryDeviceAuth],
  );
}

export { usePasswordLogIn, useWalletLogIn, useSecondaryDeviceLogIn, useLogIn };
