'use client';
import { useMemo, useState, createContext, useContext } from 'react';
import { ConnectionProvider, WalletProvider as SolanaWalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { PhantomWalletAdapter, SolflareWalletAdapter } from '@solana/wallet-adapter-wallets';
import '@solana/wallet-adapter-react-ui/styles.css';

export const NETWORKS = {
  devnet: 'https://api.devnet.solana.com',
  testnet: 'https://api.testnet.solana.com',
} as const;
export type Network = keyof typeof NETWORKS;

const NetworkContext = createContext<{network: Network, setNetwork: (n: Network) => void}>({network: 'devnet', setNetwork: () => {}});
export const useNetwork = () => useContext(NetworkContext);

export default function WalletProvider({ children }: { children: React.ReactNode }) {
  const [network, setNetwork] = useState<Network>('devnet');
  const endpoint = NETWORKS[network];
  const wallets = useMemo(() => [new PhantomWalletAdapter(), new SolflareWalletAdapter()], []);

  return (
    <NetworkContext.Provider value={{ network, setNetwork }}>
      <ConnectionProvider endpoint={endpoint}>
        <SolanaWalletProvider wallets={wallets} autoConnect>
          <WalletModalProvider>{children}</WalletModalProvider>
        </SolanaWalletProvider>
      </ConnectionProvider>
    </NetworkContext.Provider>
  );
}
