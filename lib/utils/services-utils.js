// @flow

import base64 from 'base-64';

import { getMessageForException } from './errors.js';
import type { AuthMetadata } from '../shared/identity-client-context.js';

// If this is true, then the app is able to support multiple keyservers. This
// requires the use of Tunnelbroker and the backup service to persist and sync
// the KeyserverStore.
const supportingMultipleKeyservers = false;

// If this is false, then the app no longer needs to rely on being connected to
// an authoritative keyserver for things like DMs.
const relyingOnAuthoritativeKeyserver = true;

function useIsFarcasterDCsIntegrationEnabled(): boolean {
  return true;
}

function createHTTPAuthorizationHeader(authMetadata: AuthMetadata): string {
  // explicit destructure to make it future-proof
  const { userID, deviceID, accessToken } = authMetadata;
  const payload = JSON.stringify({ userID, deviceID, accessToken });
  const base64EncodedPayload = base64.encode(payload);
  return `Bearer ${base64EncodedPayload}`;
}

function createDefaultHTTPRequestHeaders(authMetadata: AuthMetadata): {
  [string]: string,
} {
  const authorization = createHTTPAuthorizationHeader(authMetadata);
  return {
    Authorization: authorization,
  };
}

function httpResponseIsInvalidCSAT(response: Response): boolean {
  const { status } = response;
  return status === 401 || status === 403;
}

function errorMessageIsInvalidCSAT(exception: mixed): boolean {
  const errorMessage = getMessageForException(exception);
  return errorMessage === 'invalid_csat';
}

export {
  supportingMultipleKeyservers,
  relyingOnAuthoritativeKeyserver,
  createHTTPAuthorizationHeader,
  createDefaultHTTPRequestHeaders,
  httpResponseIsInvalidCSAT,
  errorMessageIsInvalidCSAT,
  useIsFarcasterDCsIntegrationEnabled,
};
