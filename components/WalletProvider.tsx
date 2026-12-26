'use client';

import React, { useMemo, useState, createContext, useContext } from 'react';
import { ConnectionProvider, WalletProvider, useWallet } from '@solana/wallet-adapter-react';
import { WalletModalProvider, WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-phantom';
import { clusterApiUrl } from '@solana/web3.js';
import '@solana/wallet-adapter-react-ui/styles.css';

type Network = 'devnet' | 'mainnet-beta';

const NetworkContext = createContext<{ network: Network; setNetwork: (n: Network) => void }>({ network: 'devnet', setNetwork: () => {} });

export function useNetwork() {
  return useContext(NetworkContext);
}

export function CustomWalletButton() {
  const { disconnect, connected, publicKey } = useWallet();
  const [copy, setCopy] = useState(false);
  const handleCopy = () => {
    if (publicKey) {
      navigator.clipboard.writeText(publicKey.toBase58());
      setCopy(true);
      setTimeout(() => setCopy(false), 2000);
    }
  };
  if (connected && publicKey) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-sm">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
          <span className="font-mono">{publicKey.toBase58().slice(0, 4)}...{publicKey.toBase58().slice(-4)}</span>
          <button onClick={handleCopy} className="ml-1 text-xs text-white/70 hover:text-white transition-colors">
            {copy ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <button onClick={() => disconnect()} className="px-4 py-2 rounded-full bg-red-500/20 border border-red-500/30 text-red-300 text-sm hover:bg-red-500/30 transition-colors">
          Disconnect
        </button>
      </div>
    );
  }
  return <WalletMultiButton className="!bg-gradient-to-r !from-violet-600 !to-purple-600 !rounded-full hover:!from-violet-500 hover:!to-purple-500 transition-all" />;
}

export default function WalletContextProvider({ children }: { children: React.ReactNode }) {
  const [network, setNetwork] = useState<Network>('devnet');
  const endpoint = useMemo(() => clusterApiUrl(network), [network]);
  const wallets = useMemo(() => [new PhantomWalletAdapter()], []);
  return (
    <NetworkContext.Provider value={{ network, setNetwork }}>
      <ConnectionProvider endpoint={endpoint}>
        <WalletProvider wallets={wallets} autoConnect>
          <WalletModalProvider>{children}</WalletModalProvider>
        </WalletProvider>
      </ConnectionProvider>
    </NetworkContext.Provider>
  );
}
