// @flow

declare module 'wagmi' {
  import type { ViemChain, ViemTransport } from 'viem';

  declare export opaque type Config;
  declare export opaque type Connector;
  declare export function createConfig(options: {
    +connectors: $ReadOnlyArray<Connector>,
    +chains: $ReadOnlyArray<ViemChain>,
    +transports: { +[number]: ViemTransport },
    +ssr?: boolean,
  }): Config;
  declare export var WagmiProvider: component(
    config: Config,
    children?: React.Node,
  );
  declare export function useAccount(): { +address?: string, ... };
  declare export function useWalletClient(): {
    +data?: {
      +signMessage: (params: { +message: string, ... }) => Promise<string>,
      ...
    },
    ...
  };
  declare export function useEnsAvatar(options: { +name?: ?string }): {
    +data?: string | null,
    ...
  };
}

declare module 'wagmi/chains' {
  import type { ViemChain } from 'viem';
  declare export var mainnet: ViemChain;
}

declare module '@rainbow-me/rainbowkit' {
  import type { Connector } from 'wagmi';

  declare export opaque type Wallet;
  declare export function connectorsForWallets(
    groups: $ReadOnlyArray<{
      +groupName: string,
      +wallets: $ReadOnlyArray<Wallet>,
    }>,
    options: { +appName: string, +projectId: ?string },
  ): Connector[];
  declare export function useAccountModal(): {
    +openAccountModal?: () => void,
    ...
  };
  declare export function useConnectModal(): {
    +openConnectModal?: () => void,
    +connectModalOpen: boolean,
  };
  declare export function emojiAvatarForAddress(address: string): {
    +color: string,
    +emoji: string,
  };
  declare export type Theme = { +colors: { +[string]: string }, ... };
  declare export function darkTheme(): Theme;
  declare export var RainbowKitProvider: component(
    theme?: Theme,
    modalSize?: 'compact' | 'wide',
    children?: React.Node,
  );
}

declare module '@rainbow-me/rainbowkit/wallets' {
  import type { Wallet } from '@rainbow-me/rainbowkit';
  declare export var injectedWallet: Wallet;
  declare export var rainbowWallet: Wallet;
  declare export var metaMaskWallet: Wallet;
  declare export var coinbaseWallet: Wallet;
  declare export var walletConnectWallet: Wallet;
}
