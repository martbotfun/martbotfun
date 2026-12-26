"use client";
import CounterBox from "@/components/CounterBox";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";

export default function CounterPage() {
  return (
    <main className="min-h-screen bg-[#020617] p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-white text-2xl font-black">MartBot - On Chain Counter</h1>
        <WalletMultiButton />
      </div>
      <CounterBox />
      <a href="/" className="text-slate-400 text-sm underline mt-4 block">Back to Bot</a>
    </main>
  );
}
