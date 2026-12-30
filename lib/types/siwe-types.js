// @flow

import type { SiweMessage } from 'siwe';

import type { SignedIdentityKeysBlob } from './crypto-types.js';
import {
  type DeviceTokenUpdateRequest,
  type PlatformDetails,
} from './device-types.js';
import { type CalendarQuery } from './entry-types.js';

export type SIWENonceResponse = {
  +nonce: string,
};

export type SIWEAuthRequest = {
  +message: string,
  +signature: string,
  +calendarQuery: CalendarQuery,
  +deviceTokenUpdateRequest?: ?DeviceTokenUpdateRequest,
  +platformDetails: PlatformDetails,
  +watchedIDs: $ReadOnlyArray<string>,
  +signedIdentityKeysBlob?: ?SignedIdentityKeysBlob,
  +initialNotificationsEncryptedMessage?: string,
  +doNotRegister?: boolean,
};

export type SIWESocialProof = {
  +siweMessage: string,
  +siweMessageSignature: string,
};

// This is a message that the rendered webpage (landing/siwe.react.js) uses to
// communicate back to the React Native WebView that is rendering it
// (native/account/siwe-panel.react.js)
export type SIWEWebViewMessage =
  | {
      +type: 'siwe_success',
      +address: string,
      +message: string,
      +signature: string,
    }
  | {
      +type: 'siwe_closed',
    }
  | {
      +type: 'siwe_wallet_retry',
      +visible: boolean,
    }
  | {
      +type: 'walletconnect_modal_update',
      +state: 'open',
      +height: number,
    }
  | {
      +type: 'walletconnect_modal_update',
      +state: 'closed',
    };

export type SIWEMessage = SiweMessage;

export type SIWEResult = {
  +address: string,
  +message: string,
  +signature: string,
  +nonceTimestamp: ?number,
};

export type IdentityWalletRegisterInput = {
  +address: string,
  +message: string,
  +signature: string,
  +fid?: ?string,
  +farcasterDCsToken?: ?string,
};

export const SIWEMessageTypes = Object.freeze({
  MSG_AUTH: 'msg_auth',
  MSG_BACKUP: 'msg_backup',
  MSG_BACKUP_RESTORE: 'msg_backup_restore',
});

export type SIWEMessageType = $Values<typeof SIWEMessageTypes>;

export type SIWESignatureRequestData =
  | { +messageType: 'msg_auth' | 'msg_backup' }
  | {
      +messageType: 'msg_backup_restore',
      +siweNonce: string,
      +siweStatement: string,
      +siweIssuedAt: string,
    };

export type SignedMessage = {
  +message: string,
  +signature: string,
};

export const legacyKeyserverSIWENonceLifetime = 30 * 60 * 1000; // 30 minutes
export const identitySIWENonceLifetime = 2 * 60 * 1000; // 2 minutes
