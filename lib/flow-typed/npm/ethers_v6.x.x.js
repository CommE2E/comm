// @flow

declare module 'ethers' {
  declare export class AlchemyProvider {
    constructor(network?: string, apiKey?: ?string): void;
    lookupAddress(address: string): Promise<string | null>;
    resolveName(name: string): Promise<string | null>;
    getAvatar(name: string): Promise<string | null>;
    getNetwork(): Promise<{ +chainId: bigint, ... }>;
  }
}
