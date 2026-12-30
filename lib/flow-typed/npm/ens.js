// @flow

declare module 'eth-ens-namehash' {
  declare module.exports: { +normalize: (name: string) => string, ... };
}

declare module 'idna-uts46-hx' {
  declare module.exports: {
    +toAscii: (
      name: string,
      options?: {
        +transitional?: boolean,
        +useStd3ASCII?: boolean,
      },
    ) => string,
    ...
  };
}

declare module 'ethers' {
  declare export class AlchemyProvider {
    constructor(network?: string, apiKey?: ?string): void;
    lookupAddress(address: string): Promise<string | null>;
    resolveName(name: string): Promise<string | null>;
    getAvatar(name: string): Promise<string | null>;
    getNetwork(): Promise<{ +chainId: bigint, ... }>;
  }
}
