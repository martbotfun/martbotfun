"use client";
import { useState } from "react";
import Link from "next/link";

export default function TradePage(){
  const [tab, setTab] = useState("Buy");
  const [amount, setAmount] = useState("0.1");
  const [price] = useState(0.0001);
  const [bonding] = useState(12.5);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-4">
      <Link href="/dashboard" className="text-sm text-slate-400">← Back to Launchpad</Link>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {/* LEFT - CHART */}
        <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-[#111] p-4">
          <div className="flex justify-between">
            <div><h1 className="text-2xl font-bold">MART / SOL</h1><p className="text-slate-400 text-sm">MartBot • 1 MART = {price} SOL</p></div>
            <span className="rounded-full bg-emerald-400/20 text-emerald-400 px-3 py-1 text-xs font-bold">Bonding {bonding}%</span>
          </div>
          <div className="mt-4 h-64 rounded-xl bg-black/40 flex items-center justify-center text-slate-500">
            Chart - TradingView coming here
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-400"><span>Bonding Curve</span><span>{bonding}% / 100%</span></div>
            <div className="mt-1 h-3 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-emerald-400" style={{width: bonding+"%"}}></div></div>
            <p className="mt-2 text-xs text-slate-500">Graduates to Raydium at 100% - 85 SOL</p>
          </div>
        </div>

        {/* RIGHT - BUY / SELL */}
        <div className="rounded-2xl border border-white/10 bg-[#111] p-4">
          <div className="flex gap-2">
            <button onClick={()=>setTab("Buy")} className={"flex-1 rounded-xl py-3 font-bold " + (tab==="Buy" ? "bg-emerald-400 text-black" : "bg-black/40")}>Buy</button>
            <button onClick={()=>setTab("Sell")} className={"flex-1 rounded-xl py-3 font-bold " + (tab==="Sell" ? "bg-red-500 text-white" : "bg-black/40")}>Sell</button>
          </div>
          <p className="mt-4 text-sm text-slate-400">Amount (SOL)</p>
          <input value={amount} onChange={e=>setAmount(e.target.value)} className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 outline-none" />
          <div className="mt-2 flex gap-2">
            {["0.1","0.5","1","5"].map(v=>(<button key={v} onClick={()=>setAmount(v)} className="flex-1 rounded-lg border border-white/10 py-2 text-xs">{v} SOL</button>))}
          </div>
          <div className="mt-4 space-y-1 text-sm text-slate-400">
            <div className="flex justify-between"><span>You receive</span><span className="text-white">{(parseFloat(amount||"0")/price).toLocaleString()} MART</span></div>
            <div className="flex justify-between"><span>Price</span><span className="text-white">{price} SOL</span></div>
            <div className="flex justify-between"><span>Fee 1%</span><span className="text-white">{(parseFloat(amount||"0")*0.01).toFixed(4)} SOL</span></div>
          </div>
          <button className={"mt-4 w-full rounded-xl py-3 font-bold " + (tab==="Buy" ? "bg-emerald-400 text-black" : "bg-red-500 text-white")}>{tab} MART</button>
          <p className="mt-3 text-center text-xs text-slate-500">Connect Wallet to Trade</p>
        </div>
      </div>

      {/* BOTTOM - TRADES */}
      <div className="mt-4 rounded-2xl border border-white/10 bg-[#111] p-4">
        <h2 className="font-bold">Recent Trades</h2>
        <p className="mt-2 text-sm text-slate-500">No trades yet - be the first to buy MART</p>
      </div>
    </div>
  );
}
