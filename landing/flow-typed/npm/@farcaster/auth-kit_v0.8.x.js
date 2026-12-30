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
