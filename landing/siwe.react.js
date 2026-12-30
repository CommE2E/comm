// @flow

import {
  connectorsForWallets,
  useConnectModal,
  RainbowKitProvider,
  darkTheme,
} from '@rainbow-me/rainbowkit';
import '@rainbow-me/rainbowkit/styles.css';
import {
  coinbaseWallet,
  metaMaskWallet,
  rainbowWallet,
  walletConnectWallet,
  // eslint-disable-next-line import/extensions
} from '@rainbow-me/rainbowkit/wallets';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import classnames from 'classnames';
import invariant from 'invariant';
import _merge from 'lodash/fp/merge.js';
import * as React from 'react';
import { http } from 'viem';
import {
  createConfig,
  useAccount,
  useDisconnect,
  useWalletClient,
  WagmiProvider,
} from 'wagmi';
// eslint-disable-next-line import/extensions
import { mainnet } from 'wagmi/chains';

import AlchemyENSCacheProvider from 'lib/components/alchemy-ens-cache-provider.react.js';
import {
  type SIWEWebViewMessage,
  SIWEMessageTypes,
} from 'lib/types/siwe-types.js';
import {
  getSIWEStatementForPublicKey,
  createSIWEMessage,
} from 'lib/utils/siwe-utils.js';

import ConnectedWalletInfo from './connected-wallet-info.react.js';
import { SIWEContext } from './siwe-context.js';
import css from './siwe.css';
import {
  useMonitorForWalletConnectModal,
  type WalletConnectModalUpdate,
} from './walletconnect-hooks.js';

function postMessageToNativeWebView(message: SIWEWebViewMessage) {
  window.ReactNativeWebView?.postMessage?.(JSON.stringify(message));
}

const projectId = process.env.COMM_WALLETCONNECT_KEY;
const alchemyKey = process.env.COMM_ALCHEMY_KEY;
const wallets = [
  rainbowWallet,
  metaMaskWallet,
  coinbaseWallet,
  walletConnectWallet,
];
const connectors = projectId
  ? connectorsForWallets([{ groupName: 'Recommended', wallets }], {
      appName: 'Comm',
      projectId,
    })
  : [];
const wagmiConfig = createConfig({
  connectors,
  chains: [mainnet],
  transports: {
    [mainnet.id]: alchemyKey
      ? http(`https://eth-mainnet.g.alchemy.com/v2/${alchemyKey}`)
      : http(),
  },
  ssr: !process.env.BROWSER,
});

type Signer = {
  +signMessage: ({ +message: string, ... }) => Promise<string>,
  ...
};
async function signInWithEthereum(
  address: string,
  signer: Signer,
  nonce: string,
  statement: string,
  issuedAt: ?string,
) {
  invariant(nonce, 'nonce must be present in signInWithEthereum');
  const message = createSIWEMessage(address, statement, nonce, issuedAt);
  const signature = await signer.signMessage({ message });
  postMessageToNativeWebView({
    type: 'siwe_success',
    address,
    message,
    signature,
  });
}

const userTextsForSIWEMessageTypes = {
  [SIWEMessageTypes.MSG_AUTH]: {
    explanationStatement:
      `To complete the login process, you’ll now be ` +
      `asked to sign a message using your wallet. ` +
      `This signature will attest that your Ethereum ` +
      `identity is represented by your new Comm identity.`,
    showTermsAgreement: true,
    buttonStatement: 'Sign in using this wallet',
  },
  [SIWEMessageTypes.MSG_BACKUP]: {
    explanationStatement:
      `Your signature on this message will be used to derive ` +
      `a secret key that will encrypt your Comm backup.`,
    showTermsAgreement: false,
    buttonStatement: 'Create a backup key',
  },
  [SIWEMessageTypes.MSG_BACKUP_RESTORE]: {
    explanationStatement:
      `Your signature on this message will be used to derive ` +
      `a secret key that will decrypt your Comm backup.`,
    showTermsAgreement: false,
    buttonStatement: 'Retrieve backup key',
  },
};

const queryClient = new QueryClient();

function WalletRetry(): React.Node {
  const { disconnect, isPending, isError } = useDisconnect();

  React.useEffect(() => {
    postMessageToNativeWebView({ type: 'siwe_wallet_retry', visible: true });
    return () => {
      postMessageToNativeWebView({ type: 'siwe_wallet_retry', visible: false });
    };
  }, []);

  return (
    <div className={css.walletRetry}>
      <h1>Wallet address unavailable</h1>
      <p role="alert">
        {isError
          ? 'Couldn’t disconnect your wallet. Try again or cancel.'
          : 'Reconnect your wallet to try again.'}
      </p>
      <button
        className={css.button}
        disabled={isPending}
        onClick={() => disconnect()}
      >
        {isPending ? 'Disconnecting…' : 'Choose a wallet'}
      </button>
      <button
        className={css.cancel}
        onClick={() => postMessageToNativeWebView({ type: 'siwe_closed' })}
      >
        Cancel
      </button>
    </div>
  );
}

function SIWE(): React.Node {
  const { address, status } = useAccount();
  const { data: signer } = useWalletClient({ query: { enabled: !!address } });
  const {
    siweNonce,
    siwePrimaryIdentityPublicKey,
    siweMessageType,
    siweMessageIssuedAt,
  } = React.useContext(SIWEContext);

  const [inProgress, setInProgress] = React.useState(false);

  const onClick = React.useCallback(async () => {
    invariant(signer, 'signer must be present during SIWE attempt');
    invariant(address, 'address must be present during SIWE attempt');
    invariant(siweNonce, 'nonce must be present during SIWE attempt');
    invariant(siweMessageType, 'message type must be set during SIWE attempt');
    invariant(
      siwePrimaryIdentityPublicKey,
      'primaryIdentityPublicKey must be present during SIWE attempt',
    );
    try {
      setInProgress(true);
      const statement = getSIWEStatementForPublicKey(
        siwePrimaryIdentityPublicKey,
        siweMessageType,
      );
      await signInWithEthereum(
        address,
        signer,
        siweNonce,
        statement,
        siweMessageIssuedAt,
      );
    } finally {
      setInProgress(false);
    }
  }, [
    address,
    signer,
    siweNonce,
    siwePrimaryIdentityPublicKey,
    siweMessageType,
    siweMessageIssuedAt,
  ]);

  const { openConnectModal, connectModalOpen } = useConnectModal();
  const hasNonce = siweNonce !== null && siweNonce !== undefined;
  React.useEffect(() => {
    if (hasNonce && openConnectModal) {
      openConnectModal();
    }
  }, [hasNonce, openConnectModal]);

  const [wcModalOpen, setWCModalOpen] = React.useState(false);

  const prevModalOpen = React.useRef(false);
  const modalOpen = connectModalOpen || wcModalOpen;
  React.useEffect(() => {
    if (!modalOpen && prevModalOpen.current && status !== 'connected') {
      postMessageToNativeWebView({ type: 'siwe_closed' });
    }
    prevModalOpen.current = modalOpen;
  }, [modalOpen, status]);

  const onWalletConnectModalUpdate = React.useCallback(
    (update: WalletConnectModalUpdate) => {
      if (update.state === 'closed') {
        setWCModalOpen(false);
        postMessageToNativeWebView({
          type: 'walletconnect_modal_update',
          ...update,
        });
      } else {
        setWCModalOpen(true);
        postMessageToNativeWebView({
          type: 'walletconnect_modal_update',
          ...update,
        });
      }
    },
    [],
  );
  useMonitorForWalletConnectModal(onWalletConnectModalUpdate);
  if (!siweMessageType) {
    return (
      <div className={css.wrapper}>
        <h1 className={css.h1}>Unable to proceed: message type not found</h1>
      </div>
    );
  }
  if (!hasNonce) {
    return (
      <div className={css.wrapper}>
        <h1 className={css.h1}>Unable to proceed: nonce not found.</h1>
      </div>
    );
  }
  if (
    siweMessageType === SIWEMessageTypes.MSG_BACKUP_RESTORE &&
    !siweMessageIssuedAt
  ) {
    return (
      <div className={css.wrapper}>
        <h1 className={css.h1}>
          Unable to proceed: issuedAt type not found for msg_backup_restore
        </h1>
      </div>
    );
  } else if (status === 'connected' && !address) {
    return <WalletRetry />;
  } else if (!signer || !address) {
    return null;
  } else {
    const { explanationStatement, buttonStatement, showTermsAgreement } =
      userTextsForSIWEMessageTypes[siweMessageType];

    let termsOfUseAndPolicyInfo = null;
    if (showTermsAgreement) {
      termsOfUseAndPolicyInfo = (
        <p>
          By signing up, you agree to our{' '}
          <a href="https://comm.app/terms">Terms of Use</a> &{' '}
          <a href="https://comm.app/privacy">Privacy Policy</a>.
        </p>
      );
    }

    const buttonClasses = classnames({
      [css.button]: true,
      [css.disabled]: inProgress,
    });

    return (
      <div className={css.wrapper}>
        <span className={css.walletDisplayText}>
          <p>Wallet Connected</p>
        </span>
        <div className={css.connectedWalletInfo}>
          <ConnectedWalletInfo address={address} />
        </div>
        <p>{explanationStatement}</p>
        {termsOfUseAndPolicyInfo}
        <button
          className={buttonClasses}
          onClick={onClick}
          disabled={inProgress}
        >
          {buttonStatement}
        </button>
      </div>
    );
  }
}

function SIWEWrapper(): React.Node {
  const theme = React.useMemo(() => {
    return _merge(darkTheme())({
      radii: {
        modal: 0,
        modalMobile: 0,
      },
      colors: {
        modalBackdrop: '#242529',
      },
    });
  }, []);
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <AlchemyENSCacheProvider>
          <RainbowKitProvider theme={theme} modalSize="compact">
            <SIWE />
          </RainbowKitProvider>
        </AlchemyENSCacheProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default SIWEWrapper;
