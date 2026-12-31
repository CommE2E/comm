// @flow

import { AlchemyProvider } from 'ethers';
import * as React from 'react';

import { ENSCacheProvider } from './ens-cache-provider.react.js';

const alchemyKey = process.env.COMM_ALCHEMY_KEY;
const ethersAlchemyProvider = new AlchemyProvider('mainnet', alchemyKey);

type Props = {
  +children: React.Node,
};
function AlchemyENSCacheProvider(props: Props): React.Node {
  const { children } = props;
  return (
    <ENSCacheProvider
      ethersProvider={ethersAlchemyProvider}
      alchemyKey={alchemyKey}
    >
      {children}
    </ENSCacheProvider>
  );
}

export default AlchemyENSCacheProvider;
