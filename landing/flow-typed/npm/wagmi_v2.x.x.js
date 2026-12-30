// @flow

declare module 'wagmi' {
  import type { ViemChain, ViemTransport } from 'viem';

  declare export opaque type Config;
  declare opaque type Emitter;
  declare opaque type Connector;
  declare export type CreateConnectorFn = (config: {
    +chains: $ReadOnlyArray<ViemChain>,
    +emitter: Emitter,
    ...
  }) => Connector;
  declare export function createConfig(options: {
    +connectors: $ReadOnlyArray<CreateConnectorFn>,
    +chains: $ReadOnlyArray<ViemChain>,
    +transports: { +[number]: ViemTransport },
    +ssr?: boolean,
  }): Config;
  declare export var WagmiProvider: component(
    config: Config,
    children?: React.Node,
  );
  declare export function useAccount(): {
    +address?: string,
    +status: 'connecting' | 'reconnecting' | 'connected' | 'disconnected',
    ...
  };
  declare export function useDisconnect(): {
    +disconnect: () => void,
    +isPending: boolean,
    +isError: boolean,
    ...
  };
  declare export function useWalletClient(options?: {
    +query?: { +enabled?: boolean },
  }): {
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
