// @flow

declare module '@farcaster/auth-kit' {
  declare export var AuthKitProvider: React.ComponentType<{
    +config: {
      +domain?: string,
      +siweUri?: string,
      +rpcUrl?: string,
      +relay?: string,
      +redirectUrl?: string,
      ...
    },
    +children: React.Node,
  }>;

  declare export type UseSignInData = { +fid?: number, ... };

  declare export function useSignIn(options: {
    +onSuccess?: (response: UseSignInData) => void,
    ...
  }): {
    +signIn: () => void,
    +connect: () => Promise<void>,
    +reconnect: () => void,
    +isSuccess: boolean,
    +isError: boolean,
    +channelToken?: string,
    +url?: string,
    +validSignature: boolean,
    ...
  };
}

declare module '@lottiefiles/lottie-player' {
  declare export class LottiePlayer extends HTMLElement {
    play(): void;
    pause(): void;
    stop(): void;
  }
}

declare module '@lottiefiles/lottie-interactivity' {
  declare export function create(options: {
    +player: string,
    +mode: 'scroll' | 'cursor' | 'chain',
    +actions: $ReadOnlyArray<{
      +visibility: [number, number],
      +type: 'seek' | 'stop' | 'play' | 'loop',
      +frames: [number] | [number, number],
      ...
    }>,
    ...
  }): {
    start(): void,
    stop(): void,
    ...
  };
}
