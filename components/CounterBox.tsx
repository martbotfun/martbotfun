"use client";
import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey, SystemProgram, Keypair } from "@solana/web3.js";
import { getProgram } from "@/lib/program";

export default function CounterBox() {
  const wallet = useWallet();
  const [count, setCount] = useState<number | null>(null);
  const [status, setStatus] = useState("");

  const counterPda = wallet.publicKey
    ? PublicKey.findProgramAddressSync(
        [Buffer.from("counter"), wallet.publicKey!.toBuffer()],
        new PublicKey("7HiruH1DsGxCKYMvEj8QF6hgAVDGQa5texQu39SqDtxZ")
      )[0]
    : null;

  const doInit = async () => {
    try {
      setStatus("Kirim Initialize...");
      const program = getProgram(wallet);
      await (program.methods.initialize() as any).accounts({
        counter: counterPda,
        authority: wallet.publicKey!,
        systemProgram: SystemProgram.programId,
      }).rpc();
      setStatus("Initialize SUKSES!");
      fetchCount();
    } catch (e: any) { setStatus("Error: " + e.message?.slice(0,100)); }
  };

  const doIncrement = async () => {
    try {
      setStatus("Kirim Increment...");
      const program = getProgram(wallet);
      await (program.methods.increment() as any).accounts({
        counter: counterPda,
        authority: wallet.publicKey!,
      }).rpc();
      setStatus("Increment SUKSES! +1");
      fetchCount();
    } catch (e: any) { setStatus("Error: " + e.message?.slice(0,100)); }
  };

  const fetchCount = async () => {
    if (!counterPda) return;
    try {
      const program = getProgram(wallet);
      const acc: any = await (program.account as any).counter.fetch(counterPda);
      setCount(acc.count.toNumber());
    } catch { setCount(null); }
  };

  if (!wallet.connected) return <p className="text-white">Connect wallet disik!</p>;

  return (
    <div className="p-4 rounded-xl bg-[#0b111f] border border-white/10 text-white">
      <h2 className="text-lg font-bold">On-Chain Counter (Devnet)</h2>
      <p className="text-sm text-slate-400">Program: 7Hiru...SqDtxZ</p>
      <p className="text-2xl font-black mt-2">Count: {count ?? "-"}</p>
      <div className="flex gap-2 mt-3">
        <button onClick={doInit} className="px-4 py-2 bg-solana rounded-lg font-bold">Initialize</button>
        <button onClick={doIncrement} className="px-4 py-2 bg-white text-black rounded-lg font-bold">Increment +1</button>
        <button onClick={fetchCount} className="px-4 py-2 bg-white/10 rounded-lg">Refresh</button>
      </div>
      <p className="text-sm mt-2 text-amber-300">{status}</p>
    </div>
  );
}
