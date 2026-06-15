import { useOutletContext } from 'react-router-dom';

export type NetworkName = 'testnet' | 'public';

export type NetworkContext = {
  network: NetworkName;
  setNetwork: (network: NetworkName) => void;
};

export function useToolkitNetwork() {
  return useOutletContext<NetworkContext>();
}
