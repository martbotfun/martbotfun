'use client';
import { useState, useEffect } from 'react';

export default function BondingPage() {
  const [sol, setSol] = useState(0);
  const [myTokens, setMyTokens] = useState(0);
  const [mySolSpent, setMySolSpent] = useState(0);
  const [amount, setAmount] = useState('0.1');
  const [trades, setTrades] = useState<string[]>([]);
  const [live, setLive] = useState(false);
  const [history, setHistory] = useState<number[]>([30 / 1073000000]);

  const virtualSol = 30;
  const virtualTokens = 1073000000;
  const tokensSold = virtualTokens - (virtualSol * virtualTokens) / (virtualSol + sol);
  const price = (virtualSol + sol) / (virtualTokens - tokensSold);
  const progress = Math.min((sol / 85) * 100, 100);
  const myValue = myTokens * price;
  const pnl = myValue - mySolSpent;

  function trade(a: number, isBuy: boolean, label: string) {
    setSol(prev => {
      const newSol = isBuy ? prev + a : Math.max(prev - a, 0);
      const newPrice = (virtualSol + newSol) / ((virtualSol * virtualTokens) / (virtualSol + newSol));
      setHistory(h => [...h.slice(-40), newPrice]);
      return newSol;
    });
    setTrades(t => [`${isBuy ? '🟢' : '🔴'} ${label} ${isBuy ? 'BUY' : 'SELL'} ${a.toFixed(2)} SOL`, ...t].slice(0, 10));
  }

  function buy() {
    const a = parseFloat(amount) || 0;
    if (a <= 0) return;
    const after = virtualTokens - (virtualSol * virtualTokens) / (virtualSol + sol + a);
    setMyTokens(myTokens + (after - tokensSold));
    setMySolSpent(mySolSpent + a);
    trade(a, true, 'Kowe');
  }

  function sell() {
    if (myTokens <= 0) return;
    const a = Math.min(parseFloat(amount) || 0, sol);
    const after = virtualTokens - (virtualSol * virtualTokens) / (virtualSol + sol - a);
    setMyTokens(Math.max(myTokens - (tokensSold - after), 0));
    setMySolSpent(Math.max(mySolSpent - a, 0));
    trade(a, false, 'Kowe');
  }

  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => {
      const a = Math.random() * 0.8 + 0.05;
      const isBuy = Math.random() > 0.4;
      trade(a, isBuy, 'Bot' + Math.floor(Math.random() * 999));
    }, 1500);
    return () => clearInterval(id);
  }, [live]);

  const max = Math.max(...history);
  const min = Math.min(...history);
  const points = history.map((p, i) => `${(i / Math.max(history.length - 1, 1)) * 100},${100 - ((p - min) / (max - min || 1)) * 90 - 5}`).join(' ');

  return (
    <main className="min-h-screen bg-black text-white p-6 flex justify-center">
      <div className="w-full max-w-md space-y-5">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">MartCoin 🚀</h1>
          <button onClick={() => setLive(!live)} className={live ? 'bg-red-500 px-4 py-2 rounded-full font-bold' : 'bg-green-500 px-4 py-2 rounded-full font-bold'}>
            {live ? '⏹ STOP LIVE' : '▶ LIVE'}
          </button>
        </div>

        <div className="bg-white/10 rounded-2xl p-5 space-y-3">
          <p>Harga: <b>{price.toFixed(10)} SOL</b></p>
          <svg viewBox="0 0 100 100" className="w-full h-32 bg-black/40 rounded-xl" preserveAspectRatio="none">
            <polyline points={points} fill="none" stroke="#4ade80" strokeWidth="2" />
          </svg>
          <p>Terkumpul: <b>{sol.toFixed(2)} / 85 SOL</b> ({progress.toFixed(1)}%)</p>
          <div className="w-full bg-white/20 rounded-full h-4 overflow-hidden">
            <div className="bg-green-400 h-full transition-all" style={{ width: progress + '%' }} />
          </div>
        </div>

        <div className="bg-white/10 rounded-2xl p-5">
          <p>Tokenku: <b>{Math.floor(myTokens).toLocaleString()}</b></p>
          <p className={pnl >= 0 ? 'text-green-400' : 'text-red-400'}>PnL: <b>{pnl >= 0 ? '+' : ''}{pnl.toFixed(4)} SOL</b></p>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {['0.1','0.5','1','5'].map(v => <button key={v} onClick={() => setAmount(v)} className="bg-white/10 p-3 rounded-xl">{v}</button>)}
        </div>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full p-4 rounded-xl bg-white/10" />
        <div className="grid grid-cols-2 gap-3">
          <button onClick={buy} className="bg-green-500 p-4 rounded-xl font-bold">BUY</button>
          <button onClick={sell} className="bg-red-500 p-4 rounded-xl font-bold">SELL</button>
        </div>
        <div className="space-y-2">
          {trades.map((t, i) => <p key={i} className="bg-white/5 p-3 rounded-xl text-sm">{t}</p>)}
        </div>
      </div>
    </main>
  );
}
