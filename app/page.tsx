function MartingalePanel() {
  const [running, setRunning] = useState(false);
  const [baseSize, setBaseSize] = useState('0.10');
  const [takeProfit, setTakeProfit] = useState('12');
  const [maxLosses, setMaxLosses] = useState('5');
  const [dryRun, setDryRun] = useState(true);
  const [profit, setProfit] = useState(0.84);

  // Simulate live P&L while bot is running
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setProfit((p) => +(p + (Math.random() > 0.45 ? 0.04 : -0.03)).toFixed(2)), 2000);
    return () => clearInterval(t);
  }, [running]);

  return (
    <section id="martingale" className="section-shell scroll-mt-24">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><p className="eyebrow"><Bot size={13} /> Strategy lab</p><h2 className="section-title">Martingale Bot</h2><p className="section-copy">Automate a disciplined double-down strategy with hard risk limits.</p></div>
        <div className={cn('flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-bold', running ? 'border-solana/30 bg-solana/10 text-solana' : 'border-white/10 bg-white/5 text-slate-400')}><span className={cn('h-2 w-2 rounded-full', running ? 'animate-pulse bg-solana' : 'bg-slate-500')} /> {running ? '● LIVE - Bot is running' : '○ STOPPED - Bot is idle'}</div>
      </div>

      {/* BOT EXPLANATION */}
      <div className="panel mb-4 p-5">
        <p className="text-sm font-bold text-white">How does this bot work?</p>
        <p className="mt-2 text-xs leading-5 text-slate-400">The bot buys <b className="text-white">{baseSize} SOL</b>. If it wins, it takes <b className="text-solana">+{takeProfit}% profit</b> and restarts. If it loses, it doubles the next buy to recover the loss. After <b className="text-white">{maxLosses} losses in a row</b>, it stops automatically to protect your balance.</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-[#0b111f] p-3"><p className="text-[10px] text-slate-500">Net P&L</p><p className={cn('mt-1 text-lg font-black', profit >= 0 ? 'text-solana' : 'text-rose-400')}>{profit >= 0 ? '+' : ''}{profit.toFixed(2)} SOL</p><p className="text-[10px] text-slate-500">{profit >= 0 ? 'Profit ✅' : 'Loss ❌ - Bot will double down'}</p></div>
          <div className="rounded-xl bg-[#0b111f] p-3"><p className="text-[10px] text-slate-500">Win rate</p><p className="mt-1 text-lg font-black text-white">68.4%</p></div>
          <div className="rounded-xl bg-[#0b111f] p-3"><p className="text-[10px] text-slate-500">Trades</p><p className="mt-1 text-lg font-black text-white">38</p></div>
          <div className="rounded-xl bg-[#0b111f] p-3"><p className="text-[10px] text-slate-500">Max risk</p><p className="mt-1 text-lg font-black text-amber-300">3.10 SOL</p></div>
        </div>
        <p className="mt-3 rounded-xl bg-amber-300/10 p-3 text-[11px] leading-5 text-amber-200">⚠️ Profit is NOT guaranteed. Martingale can win often, but one long losing streak can eat your balance. Always use Paper Mode first.</p>
      </div>

      <div className="panel p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <label><span className="label">Base size</span><input value={baseSize} onChange={(e) => setBaseSize(e.target.value)} className="field" /></label>
          <label><span className="label">Take profit %</span><input value={takeProfit} onChange={(e) => setTakeProfit(e.target.value)} className="field" /></label>
          <label><span className="label">Max doubles</span><input value={maxLosses} onChange={(e) => setMaxLosses(e.target.value)} className="field" /></label>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button onClick={() => setDryRun(!dryRun)} className="text-xs text-slate-400">Paper mode <b className={dryRun ? 'text-solana' : 'text-white'}>{dryRun ? 'ON - SAFE' : 'OFF - REAL'}</b></button>
          {/* START = GREEN, STOP = RED */}
          <button onClick={() => setRunning(!running)} className={cn('h-12 min-w-52 rounded-xl text-sm font-black transition-all', running ? 'bg-rose-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.4)] hover:bg-rose-400' : 'bg-[#14F195] text-black shadow-[0_0_20px_rgba(20,241,149,0.4)] hover:bg-[#2bff9d]')}>
            {running ? '■ STOP BOT' : '▶ START BOT'}
          </button>
        </div>
        {running && <p className="mt-4 text-center text-xs font-bold text-solana">Bot is running... Watching profit live above ↑</p>}
      </div>
    </section>
  );
}
