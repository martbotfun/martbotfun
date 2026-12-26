import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bot, CandlestickChart, Rocket, ShieldCheck, Sparkles } from "lucide-react";

const features = [
  { title: "Trade with clarity", text: "A focused terminal for faster decisions, cleaner execution, and less noise.", icon: CandlestickChart },
  { title: "Launch with confidence", text: "Build transparent token launches with the economics your community can understand.", icon: Rocket },
  { title: "Automate the edge", text: "Turn repeatable ideas into guarded strategies that work around the clock.", icon: Bot },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080d12] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(14,165,233,0.16),transparent_36%)]" />
      <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-6 md:px-8">
        <div className="flex items-center gap-3">
          <Image src="/logo.png" alt="MartBot logo" width={48} height={48} className="h-10 w-10 rounded-xl object-cover" />
          <div><p className="text-lg font-black tracking-[0.12em]">MART<span className="text-sky-400">BOT</span></p><p className="text-[10px] uppercase tracking-wider text-slate-600">Solana trading intelligence</p></div>
        </div>
        <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-sky-400/30 hover:bg-sky-400/10 hover:text-sky-300">Open workspace <ArrowRight size={15} /></Link>
      </nav>
      <section className="relative mx-auto max-w-6xl px-6 pb-24 pt-20 md:px-8 md:pt-28"><div className="max-w-3xl"><div className="mb-7 inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1.5 text-xs font-semibold text-sky-300"><Sparkles size={14} /> The smarter Solana workspace</div><h1 className="text-5xl font-semibold leading-[1.06] tracking-tight text-white md:text-7xl">Build, trade, and automate <span className="text-sky-400">with an edge.</span></h1><p className="mt-7 max-w-2xl text-base leading-7 text-slate-500 md:text-lg">MartBot brings token launches, precise execution, and intelligent automation into one professional command center for the Solana ecosystem.</p><div className="mt-9 flex flex-wrap gap-3"><Link href="/dashboard" className="inline-flex items-center gap-2 rounded-xl bg-sky-400 px-5 py-3 text-sm font-bold text-[#06111b] shadow-[0_8px_28px_rgba(56,189,248,0.18)] transition hover:bg-sky-300">Enter MartBot <ArrowRight size={16} /></Link><Link href="/dashboard" className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-white/20 hover:text-white">Explore the workspace</Link></div></div><div className="mt-20 grid gap-4 md:grid-cols-3">{features.map(({ title, text, icon: Icon }) => <div key={title} className="rounded-2xl border border-white/[0.08] bg-[#101923]/80 p-5 backdrop-blur transition hover:-translate-y-1 hover:border-sky-400/25"><div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-sky-400/10 text-sky-300"><Icon size={19} /></div><h2 className="font-semibold">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></div>)}</div><div className="mt-20 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/[0.08] pt-6 text-xs text-slate-600"><span className="flex items-center gap-2"><ShieldCheck size={14} className="text-emerald-400" /> Transparent by design</span><span>Real-time workspace preview</span><span>Built for Solana natives</span></div></section>
    </main>
  );
}
