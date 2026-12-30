// @flow

declare module '@rainbow-me/rainbowkit' {
  import type { CreateConnectorFn } from 'wagmi';

  declare export type Wallet = {
    +id: string,
    +name: string,
    ...
  };
  declare export type CreateWalletFn = (options: {
    +appName: string,
    +projectId: string,
    ...
  }) => Wallet;
  declare export function connectorsForWallets(
    groups: $ReadOnlyArray<{
      +groupName: string,
      +wallets: $ReadOnlyArray<CreateWalletFn>,
    }>,
    options: { +appName: string, +projectId: string },
  ): CreateConnectorFn[];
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
  import type { CreateWalletFn } from '@rainbow-me/rainbowkit';
  declare export var injectedWallet: CreateWalletFn;
  declare export var rainbowWallet: CreateWalletFn;
  declare export var metaMaskWallet: CreateWalletFn;
  declare export var coinbaseWallet: CreateWalletFn;
  declare export var walletConnectWallet: CreateWalletFn;
}
