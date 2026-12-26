"use client";
import { useState } from "react";
const menuItems = ["Dashboard","Launchpad","Trading Terminal","Trading Bots","Portfolio","Analytics","Settings"];
const botItems = [
  { name: "Sniper Bot", description: "Buy newly launched tokens", status: "Active", color: "#22c55e" },
  { name: "DCA Bot", description: "Automated dollar cost averaging", status: "Paused", color: "#f59e0b" },
  { name: "Grid Bot", description: "Trade within price ranges", status: "Active", color: "#22c55e" },
  { name: "Copy Trading", description: "Follow successful wallets", status: "Inactive", color: "#94a3b8" },
];
const tokens = [
  { name: "BONK", symbol: "$BONK", price: "$0.000024", change: "+12.8%" },
  { name: "WIF", symbol: "$WIF", price: "$1.82", change: "+8.4%" },
  { name: "JUP", symbol: "$JUP", price: "$0.91", change: "-2.1%" },
  { name: "POPCAT", symbol: "$POPCAT", price: "$0.64", change: "+5.6%" },
];
export default function Home() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  return (
    <main className="min-h-screen bg-[#080d12] text-white md:flex">
      <aside className="w-full border-b border-white/10 bg-[#0d141c] p-5 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 font-black text-black">M</div>
          <div><h1 className="text-xl font-black tracking-wide">MART<span className="text-emerald-400">BOT</span></h1><p className="text-xs text-slate-500">Solana Trading Ecosystem</p></div>
        </div>
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-500">Workspace</p>
        <nav className="grid grid-cols-2 gap-2 md:block md:space-y-2">
          {menuItems.map((item) => (
            <button key={item} onClick={() => setActiveMenu(item)} className={`w-full rounded-xl px-4 py-3 text-left text-sm transition ${activeMenu === item ? "bg-emerald-400 font-bold text-black" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>{item}</button>
          ))}
        </nav>
        <div className="mt-8 hidden rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-4 md:block">
          <p className="text-sm font-bold text-emerald-300">MartBot Pro</p>
          <p className="mt-2 text-xs leading-5 text-slate-400">Your trading tools, launchpad and bots in one place.</p>
          <div className="mt-4 h-1.5 rounded-full bg-white/10"><div className="h-1.5 w-2/3 rounded-full bg-emerald-400" /></div>
          <p className="mt-2 text-xs text-slate-500">Development preview</p>
        </div>
      </aside>
      <section className="min-w-0 flex-1 p-5 md:p-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-sm text-slate-500">Solana Ecosystem / Overview</p><h2 className="mt-1 text-2xl font-bold md:text-3xl">{activeMenu}</h2></div>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs text-emerald-300">● Dev Preview</span>
            <button className="rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-bold text-black hover:bg-emerald-300">Connect Wallet</button>
          </div>
        </header>
        {activeMenu === "Dashboard" ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[["Portfolio Balance","$12,450.80","+8.24%"],["Total Profit / Loss","+$2,450.20","+12.6%"],["Active Bots","3 Bots","2 running"],["Trading Volume","$48,290","This month"]].map(([label,value,detail]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-[#101923] p-5"><p className="text-sm text-slate-400">{label}</p><h3 className="mt-3 text-2xl font-bold">{value}</h3><p className="mt-2 text-xs text-emerald-400">{detail}</p></div>
              ))}
            </div>
            <div className="mt-6 grid gap-6 xl:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-[#101923] p-6 xl:col-span-2">
                <div className="flex items-center justify-between"><div><h3 className="font-bold">Portfolio Performance</h3><p className="mt-1 text-xs text-slate-500">Simulated account performance</p></div><span className="rounded-lg bg-emerald-400/10 px-3 py-2 text-sm text-emerald-400">+18.6%</span></div>
                <div className="mt-8 flex h-48 items-end gap-2">{[35,48,40,62,53,72,60,82,70,92,78,100].map((height,i) => (<div key={i} className="flex-1 rounded-t-md bg-emerald-400/70 hover:bg-emerald-300" style={{height:`${height}%`}} />))}</div>
                <div className="mt-3 flex justify-between text-xs text-slate-500"><span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Week 4</span></div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#101923] p-6">
                <h3 className="font-bold">Quick Actions</h3>
                <div className="mt-5 space-y-3">
                  {["Launch a Token","Open Trading Terminal","Create Trading Bot","View Portfolio"].map((action) => (
                    <button key={action} onClick={() => setActiveMenu(action==="Launch a Token"?"Launchpad":action==="Create Trading Bot"?"Trading Bots":action==="View Portfolio"?"Portfolio":"Trading Terminal")} className="w-full rounded-xl border border-white/10 bg-white/5 p-4 text-left text-sm hover:border-emerald-400/40 hover:bg-emerald-400/5"><span className="text-emerald-400">↗</span><span className="ml-2">{action}</span></button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-6 grid gap-6 xl:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#101923] p-6">
                <div className="mb-5 flex items-center justify-between"><h3 className="font-bold">Trending Tokens</h3><button onClick={() => setActiveMenu("Launchpad")} className="text-xs text-emerald-400">View all →</button></div>
                <div className="space-y-4">{tokens.map((token) => (<div key={token.name} className="flex items-center justify-between border-b border-white/5 pb-3 last:border-0"><div><p className="font-bold">{token.name}</p><p className="text-xs text-slate-500">{token.symbol}</p></div><div className="text-right"><p className="text-sm">{token.price}</p><p className={`text-xs ${token.change.startsWith("+")?"text-emerald-400":"text-red-400"}`}>{token.change}</p></div></div>))}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#101923] p-6">
                <div className="mb-5 flex items-center justify-between"><h3 className="font-bold">Trading Bots</h3><button onClick={() => setActiveMenu("Trading Bots")} className="text-xs text-emerald-400">Manage →</button></div>
                <div className="space-y-4">{botItems.map((bot) => (<div key={bot.name} className="flex items-center justify-between gap-3"><div><p className="text-sm font-bold">{bot.name}</p><p className="mt-1 text-xs text-slate-500">{bot.description}</p></div><span className="shrink-0 text-xs" style={{color:bot.color}}>● {bot.status}</span></div>))}</div>
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#101923] p-8 md:p-12">
            <p className="text-sm text-emerald-400">MARTBOT WORKSPACE</p><h3 className="mt-3 text-2xl font-bold">{activeMenu}</h3>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">This section is part of the MartBot development preview. We will build its features step by step.</p>
            <button onClick={() => setActiveMenu("Dashboard")} className="mt-6 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-black">Back to Dashboard</button>
          </div>
        )}
        <footer className="mt-8 border-t border-white/10 pt-5 text-xs text-slate-600">MARTBOT © 2026 · Built for the Solana ecosystem · Demo data only</footer>
      </section>
    </main>
  );
}
