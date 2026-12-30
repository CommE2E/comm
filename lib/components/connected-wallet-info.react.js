// @flow

import { emojiAvatarForAddress, useAccountModal } from '@rainbow-me/rainbowkit';
import * as React from 'react';
import { useAccount, useEnsAvatar } from 'wagmi';

import css from './connected-wallet-info.css';
import SWMansionIcon from './swmansion-icon.react.js';
import { useENSName } from '../hooks/names-cache.js';

function shortenAddressToFitWidth(address: string): string {
  if (address.length < 22) {
    return address;
  }
  return `${address.slice(0, 10)}…${address.slice(-10)}`;
}

type RainbowKitEmojiAvatar = {
  +color: string,
  +emoji: string,
};

function ConnectedWalletInfo(): React.Node {
  const { address } = useAccount();
  return address ? <WalletInfo address={address} /> : null;
}

function WalletInfo({ address }: { +address: string }): React.Node {
  const { openAccountModal } = useAccountModal();
  const potentiallyENSName = useENSName(address);

  const emojiAvatar: RainbowKitEmojiAvatar = React.useMemo(
    () => emojiAvatarForAddress(address),
    [address],
  );

  const emojiAvatarStyle = React.useMemo(
    () => ({ backgroundColor: emojiAvatar.color }),
    [emojiAvatar.color],
  );

  const emojiAvatarView = React.useMemo(
    () => <p>{emojiAvatar.emoji}</p>,
    [emojiAvatar.emoji],
  );

  const ensName =
    address === potentiallyENSName ? undefined : potentiallyENSName;
  const { data: ensAvatarURI } = useEnsAvatar({
    name: ensName,
  });
  const potentiallyENSAvatar = React.useMemo(
    () => <img src={ensAvatarURI} height="34px" width="34px" />,
    [ensAvatarURI],
  );

  const onClick = React.useCallback(() => {
    openAccountModal && openAccountModal();
  }, [openAccountModal]);

  return (
    <div className={css.container} onClick={onClick} title={potentiallyENSName}>
      <div className={css.avatar} style={emojiAvatarStyle}>
        {ensAvatarURI ? potentiallyENSAvatar : emojiAvatarView}
      </div>
      <div className={css.address}>
        <p>{shortenAddressToFitWidth(potentiallyENSName)}</p>
      </div>
      <div className={css.chevronDown}>
        <SWMansionIcon icon="chevron-down" size={18} />
      </div>
    </div>
  );
}

export default ConnectedWalletInfo;
