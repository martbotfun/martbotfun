'use client';

import Image from 'next/image';
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { create } from 'zustand';
import {
  ArrowDownToLine,
  ArrowUpRight,
  BarChart3,
  Bot,
  Check,
  ChevronDown,
  CircleHelp,
  Copy,
  ExternalLink,
  Flame,
  Github,
  LayoutGrid,
  LineChart,
  Menu,
  Plus,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
  X,
  Zap,
  ImagePlus,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const SOLANA_GREEN = '#14F195';

type TokenStatus = 'bonding' | 'graduated';
type TradeSide = 'buy' | 'sell';
type PairAsset = 'MART' | 'SOL' | 'USDT' | 'CUSTOM';

type Token = {
  id: string;
  name: string;
  symbol: string;
  tagline: string;
  creator: string;
  color: string;
  status: TokenStatus;
  price: number;
  marketCap: number;
  volume: number;
  holders: number;
  progress: number;
  change: number;
  supply: number;
  curveScale: number;
  history: number[];
  created: string;
  logoUrl?: string;
  websiteUrl?: string;
  twitterUrl?: string;
  telegramUrl?: string;
  pairAsset?: PairAsset;
  pairBaseMint?: string;
  pairQuoteMint?: string;
  firstBuyAmount?: number;
};

type MarketStore = {
  tokens: Token[];
  selectedId: string;
  selectToken: (id: string) => void;
  addToken: (token: Token) => void;
  updateToken: (id: string, update: Partial<Token>) => void;
};

const initialTokens: Token[] = [
  {
    id: 'sol-surfers',
    name: 'Sol Surfers',
    symbol: 'SURF',
    tagline: 'Ride the green wave.',
    creator: '7fK...m2Q',
    color: '#ff8b5c',
    status: 'bonding',
    price: 0.00042,
    marketCap: 42.8,
    volume: 18.4,
    holders: 286,
    progress: 68,
    change: 128.4,
    supply: 91200,
    curveScale: 500000,
    history: [17, 22, 20, 27, 25, 35, 31, 44, 41, 52, 49, 61, 58, 68, 73, 80, 76, 88],
    created: '2m ago',
  },
  {
    id: 'bonk-orbit',
    name: 'Bonk Orbit',
    symbol: 'ORBIT',
    tagline: 'Bonk beyond the atmosphere.',
    creator: '9xP...Qe8',
    color: '#a97cff',
    status: 'bonding',
    price: 0.00019,
    marketCap: 19.3,
    volume: 9.7,
    holders: 174,
    progress: 41,
    change: 52.1,
    supply: 67500,
    curveScale: 500000,
    history: [28, 30, 27, 32, 36, 34, 39, 45, 43, 49, 47, 55, 59, 56, 62, 64, 66, 71],
    created: '5m ago',
  },
  {
    id: 'cat-laser',
    name: 'Cat With Laser',
    symbol: 'LASER',
    tagline: 'Target acquired. Liquidity pending.',
    creator: '4pB...j8N',
    color: '#27d9a6',
    status: 'bonding',
    price: 0.00008,
    marketCap: 8.1,
    volume: 4.2,
    holders: 93,
    progress: 22,
    change: -4.8,
    supply: 35200,
    curveScale: 500000,
    history: [54, 51, 58, 50, 46, 49, 43, 40, 42, 38, 44, 41, 39, 34, 37, 36, 31, 29],
    created: '11m ago',
  },
  {
    id: 'wif-energy',
    name: 'Wif Energy',
    symbol: 'WATT',
    tagline: 'Powered by good vibes.',
    creator: '2dL...e7A',
    color: '#f7c958',
    status: 'graduated',
    price: 0.00231,
    marketCap: 231.5,
    volume: 86.2,
    holders: 1218,
    progress: 100,
    change: 24.6,
    supply: 100000,
    curveScale: 500000,
    history: [22, 25, 31, 29, 38, 42, 40, 51, 54, 61, 59, 68, 73, 70, 81, 84, 88, 96],
    created: '1h ago',
  },
  {
    id: 'green-candle',
    name: 'Green Candle',
    symbol: 'CANDLE',
    tagline: 'One candle at a time.',
    creator: '8aT...c3V',
    color: '#45a7ff',
    status: 'bonding',
    price: 0.00011,
    marketCap: 11.2,
    volume: 5.8,
    holders: 128,
    progress: 29,
    change: 16.3,
    supply: 44800,
    curveScale: 500000,
    history: [33, 37, 35, 39, 38, 45, 44, 46, 51, 48, 55, 59, 58, 64, 68, 67, 72, 77],
    created: '17m ago',
  },
];

const useMarketStore = create<MarketStore>((set) => ({
  tokens: initialTokens,
  selectedId: initialTokens[0].id,
  selectToken: (selectedId) => set({ selectedId }),
  addToken: (token) => set((state) => ({ tokens: [token, ...state.tokens], selectedId: token.id })),
  updateToken: (id, update) =>
    set((state) => ({ tokens: state.tokens.map((token) => (token.id === id ? { ...token, ...update } : token)) })),
}));

const formatSol = (value: number, digits = 2) => `${value.toFixed(digits)} SOL`;
const formatUsd = (value: number) => `$${value.toFixed(value < 1 ? 3 : 2)}`;
const formatCompact = (value: number) => value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value.toFixed(1);
const time = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function normalizeUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.toString();
  } catch {
    return null;
  }
}

function curvePrice(token: Token, supply = token.supply) {
  return 0.000035 * Math.pow(1 + supply / token.curveScale, 2);
}

function curveTrade(token: Token, side: TradeSide, solAmount: number) {
  const current = curvePrice(token);
  if (side === 'buy') {
    const tokenAmount = solAmount / (current * (1 + 0.012 * (solAmount / Math.max(token.marketCap, 1))));
    const nextSupply = token.supply + tokenAmount;
    const nextPrice = curvePrice(token, nextSupply);
    return { tokenAmount, nextSupply, nextPrice, averagePrice: (current + nextPrice) / 2 };
  }
  const tokenAmount = Math.min(token.supply * 0.08, solAmount / current);
  const nextSupply = Math.max(0, token.supply - tokenAmount);
  const nextPrice = curvePrice(token, nextSupply);
  return { tokenAmount, nextSupply, nextPrice, averagePrice: (current + nextPrice) / 2 };
}

function makeChartPath(points: number[], width = 760, height = 220) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  return points.map((point, index) => {
    const x = (index / (points.length - 1)) * width;
    const y = height - ((point - min) / Math.max(max - min, 1)) * (height - 24) - 12;
    return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
}

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-white/10 bg-[#0d1930] shadow-[0_0_22px_rgba(20,241,149,0.15)]">
        <Image src="/logo.png" alt="MartBot" fill className="object-cover" sizes="36px" priority />
      </div>
      <div className="leading-none">
        <div className="font-display text-[17px] font-black tracking-tight text-white">Mart<span className="text-solana">Bot</span></div>
        <div className="mt-1 text-[8px] font-semibold uppercase tracking-[0.23em] text-slate-500">launchpad</div>
      </div>
    </div>
  );
}

function StatusDot({ className }: { className?: string }) {
  return <span className={cn('inline-block h-1.5 w-1.5 rounded-full bg-solana shadow-[0_0_8px_#14F195]', className)} />;
}

function TokenAvatar({ token, size = 'md' }: { token: Token; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 font-display font-black text-slate-950 shadow-lg',
        size === 'sm' && 'h-9 w-9 text-xs',
        size === 'md' && 'h-11 w-11 text-sm',
        size === 'lg' && 'h-16 w-16 text-xl',
      )}
      style={{ background: `linear-gradient(135deg, ${token.color}, #f3f4f6 180%)` }}
    >
      {token.logoUrl ? <img src={token.logoUrl} alt={`${token.name} logo`} className="h-full w-full object-cover" /> : token.symbol.slice(0, 2)}
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.75),transparent_34%)]" />
    </div>
  );
}

function StatPill({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center gap-2 whitespace-nowrap">
      <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500">{label}</span>
      <span className={cn('text-xs font-bold text-slate-200', accent && 'text-solana')}>{value}</span>
    </div>
  );
}

function TokenRow({ token, active, onClick }: { token: Token; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={cn('group flex w-full items-center gap-3 border-b border-white/[0.055] px-4 py-3.5 text-left transition-colors hover:bg-white/[0.035]', active && 'bg-solana/[0.07]')}>
      <TokenAvatar token={token} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-bold text-white">{token.name}</p>
          {token.status === 'graduated' && <span className="rounded-full bg-solana/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-solana">LP</span>}
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-500">
          <span className="text-slate-400">${token.symbol}</span>
          <span>·</span>
          <span>{token.created}</span>
        </div>
      </div>
      <div className="text-right">
        <p className="text-xs font-semibold text-slate-200">{formatUsd(token.price)}</p>
        <p className={cn('mt-1 text-[10px] font-semibold', token.change >= 0 ? 'text-solana' : 'text-rose-400')}>
          {token.change >= 0 ? '+' : ''}{token.change.toFixed(1)}%
        </p>
      </div>
    </button>
  );
}

function Chart({ token }: { token: Token }) {
  const path = makeChartPath(token.history);
  const area = `${path} L 760 220 L 0 220 Z`;
  return (
    <div className="relative h-[238px] w-full overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0b111f] px-2 pt-3 sm:h-[270px] sm:px-4">
      <div className="pointer-events-none absolute inset-x-4 top-4 flex justify-between text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-600">
        <span>Price / USD</span>
        <span>Live curve</span>
      </div>
      <svg viewBox="0 0 760 220" preserveAspectRatio="none" className="absolute inset-x-3 bottom-2 h-[210px] w-[calc(100%-24px)] sm:inset-x-4 sm:h-[238px] sm:w-[calc(100%-32px)]" role="img" aria-label={`${token.name} price chart`}>
        <defs>
          <linearGradient id="chartArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={SOLANA_GREEN} stopOpacity="0.22" />
            <stop offset="100%" stopColor={SOLANA_GREEN} stopOpacity="0" />
          </linearGradient>
          <filter id="chartGlow"><feGaussianBlur stdDeviation="4" result="coloredBlur" /><feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        {[35, 90, 145, 200].map((y) => <line key={y} x1="0" x2="760" y1={y} y2={y} stroke="rgba(148,163,184,0.08)" strokeDasharray="3 5" />)}
        <path d={area} fill="url(#chartArea)" />
        <motion.path d={path} fill="none" stroke={SOLANA_GREEN} strokeWidth="2.5" strokeLinecap="round" filter="url(#chartGlow)" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: 'easeOut' }} />
      </svg>
      <div className="absolute bottom-3 left-5 right-5 flex justify-between text-[9px] font-medium text-slate-600"><span>24h ago</span><span>12h</span><span>now</span></div>
    </div>
  );
}

function CreateTokenModal({ onClose }: { onClose: () => void }) {
  const addToken = useMarketStore((state) => state.addToken);
  const [form, setForm] = useState({ name: '', symbol: '', tagline: '', websiteUrl: '', twitterUrl: '', telegramUrl: '', pairAsset: 'SOL' as PairAsset, pairBaseMint: '', pairQuoteMint: '', firstBuyAmount: '0.5', buyOnDeploy: true });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isLaunching, setIsLaunching] = useState(false);
  const [created, setCreated] = useState(false);

  const chooseLogo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setFileError(null);
    if (!file) {
      setLogoFile(null);
      setLogoPreview(null);
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setLogoFile(null);
      setLogoPreview(null);
      setFileError('Token logos must be 3 MB or smaller.');
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setLogoFile(null);
      setLogoPreview(null);
      setFileError('Use a PNG, JPEG, or WebP image.');
      return;
    }
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = () => setLogoPreview(typeof reader.result === 'string' ? reader.result : null);
    reader.readAsDataURL(file);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLaunching(true);
    setFileError(null);
    const websiteUrl = normalizeUrl(form.websiteUrl);
    const twitterUrl = normalizeUrl(form.twitterUrl);
    const telegramUrl = normalizeUrl(form.telegramUrl);
    const invalidLink = websiteUrl === null ? 'Website' : twitterUrl === null ? 'X / Twitter' : telegramUrl === null ? 'Telegram' : null;
    if (invalidLink) {
      setFileError(`${invalidLink} link must start with http:// or https://.`);
      setIsLaunching(false);
      return;
    }
    let logoUrl: string | undefined;
    if (logoFile) {
      try {
        const body = new FormData();
        body.append('file', logoFile);
        const response = await fetch('/api/token-logo', { method: 'POST', body });
        const payload = await response.json().catch(() => null) as { url?: string; error?: string } | null;
        if (response.ok && payload?.url) {
          logoUrl = payload.url;
        } else if (logoPreview) {
          logoUrl = logoPreview;
          setFileError('Logo storage is unavailable in this preview, so the local preview will be used.');
        } else {
          setFileError(payload?.error ?? 'The logo could not be uploaded.');
          setIsLaunching(false);
          return;
        }
      } catch {
        if (logoPreview) {
          logoUrl = logoPreview;
          setFileError('Logo storage is unavailable in this preview, so the local preview will be used.');
        } else {
          setFileError('The logo could not be uploaded.');
          setIsLaunching(false);
          return;
        }
      }
    }
    const name = form.name.trim() || 'Untitled Signal';
    const symbol = form.symbol.trim().toUpperCase().slice(0, 8) || 'SIGNAL';
    const firstBuy = form.buyOnDeploy ? Math.max(0, Number(form.firstBuyAmount) || 0) : 0;
    const newToken: Token = {
      id: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
      name,
      symbol,
      tagline: form.tagline.trim() || 'The next signal on Solana.',
      creator: 'you...now',
      color: ['#14F195', '#45a7ff', '#f7c958', '#ff8b5c'][Math.floor(Math.random() * 4)],
      status: 'bonding',
      price: 0.000035,
      marketCap: 3.5 + firstBuy,
      volume: firstBuy,
      holders: 1,
      progress: Math.min(100, firstBuy / 1.5),
      change: 0,
      supply: 10000 + firstBuy * 20000,
      curveScale: 500000,
      history: [28, 28, 28, 28, 28, 28, 28, 28],
      created: 'just now',
      logoUrl,
      websiteUrl: websiteUrl || undefined,
      twitterUrl: twitterUrl || undefined,
      telegramUrl: telegramUrl || undefined,
      pairAsset: form.pairAsset,
      pairBaseMint: form.pairAsset === 'CUSTOM' ? form.pairBaseMint.trim() || undefined : undefined,
      pairQuoteMint: form.pairAsset === 'CUSTOM' ? form.pairQuoteMint.trim() || undefined : form.pairAsset,
      firstBuyAmount: firstBuy,
    };
    addToken(newToken);
    setCreated(true);
    setIsLaunching(false);
    window.setTimeout(onClose, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#02050d]/80 p-0 backdrop-blur-md sm:items-center sm:p-6">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="max-h-[calc(100vh-1rem)] w-full max-w-lg overflow-y-auto rounded-t-[28px] border border-white/10 bg-[#101827] p-5 shadow-2xl sm:max-h-[calc(100vh-3rem)] sm:rounded-[28px] sm:p-7">
        <div className="mb-7 flex items-start justify-between">
          <div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-solana">Launch terminal</p><h2 className="font-display text-2xl font-black text-white">Create a new token</h2><p className="mt-2 text-sm leading-6 text-slate-400">Launch instantly on the bonding curve. No presale, no gatekeepers.</p></div>
          <button onClick={onClose} aria-label="Close" className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-white/5 hover:text-white"><X size={18} /></button>
        </div>
        {created ? <div className="flex flex-col items-center justify-center py-12 text-center"><div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-solana/10 text-solana"><Check size={30} /></div><h3 className="text-lg font-bold text-white">Token is live</h3><p className="mt-2 text-sm text-slate-400">Your launch has been added to the live feed.</p></div> : <form onSubmit={submit} className="space-y-5"><label className="block"><span className="mb-2 block text-xs font-semibold text-slate-300">Token name</span><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Moon Frog" className="field" /></label><div className="grid grid-cols-2 gap-4"><label className="block"><span className="mb-2 block text-xs font-semibold text-slate-300">Ticker</span><input required value={form.symbol} onChange={(event) => setForm({ ...form, symbol: event.target.value })} placeholder="MOON" className="field uppercase" /></label><label className="block"><span className="mb-2 block text-xs font-semibold text-slate-300">Network</span><div className="field flex items-center justify-between text-slate-300"><span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-solana" /> Solana</span><ChevronDown size={15} className="text-slate-600" /></div></label></div><label className="block"><span className="mb-2 block text-xs font-semibold text-slate-300">One-line description</span><input value={form.tagline} onChange={(event) => setForm({ ...form, tagline: event.target.value })} placeholder="What makes this one different?" className="field" /></label><div className="rounded-2xl border border-white/[0.07] bg-[#0b111f] p-4"><div className="mb-3 flex items-center justify-between"><div><p className="text-xs font-bold text-white">Social links</p><p className="mt-1 text-[10px] text-slate-500">Help traders find the real community.</p></div><ExternalLink size={15} className="text-slate-600" /></div><div className="grid gap-3 sm:grid-cols-3"><input value={form.websiteUrl} onChange={(event) => setForm({ ...form, websiteUrl: event.target.value })} placeholder="Website URL" className="field" inputMode="url" /><input value={form.twitterUrl} onChange={(event) => setForm({ ...form, twitterUrl: event.target.value })} placeholder="X / Twitter URL" className="field" inputMode="url" /><input value={form.telegramUrl} onChange={(event) => setForm({ ...form, telegramUrl: event.target.value })} placeholder="Telegram URL" className="field" inputMode="url" /></div></div><div className="rounded-2xl border border-white/[0.07] bg-[#0b111f] p-4"><div className="mb-3"><p className="text-xs font-bold text-white">Trading pair</p><p className="mt-1 text-[10px] text-slate-500">Choose the quote asset for this launch.</p></div><select value={form.pairAsset} onChange={(event) => setForm({ ...form, pairAsset: event.target.value as PairAsset })} className="field"><option value="MART">MART</option><option value="SOL">SOL</option><option value="USDT">USDT</option><option value="CUSTOM">Custom</option></select>{form.pairAsset === 'CUSTOM' && <div className="mt-3 grid gap-3 sm:grid-cols-2"><input value={form.pairBaseMint} onChange={(event) => setForm({ ...form, pairBaseMint: event.target.value })} placeholder="Base mint address" className="field" /><input value={form.pairQuoteMint} onChange={(event) => setForm({ ...form, pairQuoteMint: event.target.value })} placeholder="Quote mint address" className="field" /></div>}</div><div className="rounded-2xl border border-solana/20 bg-solana/[0.04] p-4"><div className="mb-3 flex items-center justify-between"><div><p className="text-xs font-bold text-white">Buy / First Buy</p><p className="mt-1 text-[10px] text-slate-500">First buy by deployer when token launches.</p></div><button type="button" onClick={() => setForm({ ...form, buyOnDeploy: !form.buyOnDeploy })} className={cn('flex h-6 w-10 items-center rounded-full p-1', form.buyOnDeploy ? 'bg-solana' : 'bg-white/10')}><span className={cn('h-4 w-4 rounded-full bg-[#07111c] transition-transform', form.buyOnDeploy && 'translate-x-4')} /></button></div>{form.buyOnDeploy && <><div className="relative"><input value={form.firstBuyAmount} onChange={(event) => setForm({ ...form, firstBuyAmount: event.target.value })} placeholder="0.5" inputMode="decimal" className="field pr-16" /><span className="field-suffix">{form.pairAsset === 'CUSTOM' ? 'SOL' : form.pairAsset}</span></div><div className="mt-3 flex gap-2">{['0.1','0.5','1','5'].map((v) => <button key={v} type="button" onClick={() => setForm({ ...form, firstBuyAmount: v })} className="amount-chip">{v}</button>)}</div><p className="mt-3 text-[10px] text-slate-500">You will be the first buyer with <span className="font-bold text-solana">{form.firstBuyAmount || '0'} {form.pairAsset === 'CUSTOM' ? 'SOL' : form.pairAsset}</span> on deploy.</p></>}</div><div><span className="mb-2 block text-xs font-semibold text-slate-300">Token logo <span className="font-normal text-slate-500">(optional)</span></span><label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-white/15 bg-[#0b111f] p-3 transition-colors hover:border-solana/40 hover:bg-solana/[0.03]"><div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] text-slate-500">{logoPreview ? <img src={logoPreview} alt="Logo preview" className="h-full w-full object-cover" /> : <ImagePlus size={18} />}</div><div className="min-w-0"><p className="text-xs font-bold text-white">{logoFile ? logoFile.name : 'Upload an image'}</p><p className="mt-1 text-[10px] text-slate-500">PNG, JPEG, or WebP · max 3 MB</p></div><input type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseLogo} className="sr-only" /></label>{fileError && <p className="mt-2 text-xs font-semibold text-rose-300">{fileError}</p>}</div><div className="rounded-2xl border border-solana/15 bg-solana/[0.045] p-4"><div className="flex items-start gap-3"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-solana" /><div><p className="text-xs font-bold text-white">Fair launch mechanics</p><p className="mt-1 text-[11px] leading-5 text-slate-400">Trading starts on the curve immediately. When the curve fills, liquidity graduates to a DEX pool.</p></div></div></div><button type="submit" disabled={isLaunching} className="button-primary w-full"><Rocket size={16} /> {isLaunching ? 'Uploading logo...' : 'Launch token'}</button></form>}
      </motion.div>
    </div>
  );
}

function MartingalePanel() {
  const [running, setRunning] = useState(false);
  const [baseSize, setBaseSize] = useState('0.10');
  const [takeProfit, setTakeProfit] = useState('12');
  const [maxLosses, setMaxLosses] = useState('5');
  const [dryRun, setDryRun] = useState(true);
  return (
    <section id="martingale" className="section-shell scroll-mt-24">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="eyebrow"><Bot size={13} /> Strategy lab</p><h2 className="section-title">Martingale Bot</h2><p className="section-copy">Automate a disciplined double-down strategy with hard risk limits.</p></div><div className="flex items-center gap-2 text-[11px] text-slate-500"><span className={cn('h-2 w-2 rounded-full', running ? 'bg-solana shadow-[0_0_8px_#14F195]' : 'bg-slate-600')} /> {running ? 'Paper session active' : 'Ready for a paper session'}</div></div>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="panel p-5 sm:p-6">
          <div className="mb-6 flex items-center justify-between"><div><p className="text-sm font-bold text-white">Strategy controls</p><p className="mt-1 text-xs text-slate-500">Configure the guardrails before you start.</p></div><div className="rounded-xl border border-solana/20 bg-solana/10 p-2 text-solana"><Zap size={16} /></div></div>
          <div className="grid gap-4 sm:grid-cols-3"><label><span className="label">Base size</span><div className="relative"><input value={baseSize} onChange={(event) => setBaseSize(event.target.value)} className="field pr-14" inputMode="decimal" /><span className="field-suffix">SOL</span></div></label><label><span className="label">Take profit</span><div className="relative"><input value={takeProfit} onChange={(event) => setTakeProfit(event.target.value)} className="field pr-10" inputMode="decimal" /><span className="field-suffix">%</span></div></label><label><span className="label">Max doubles</span><div className="relative"><input value={maxLosses} onChange={(event) => setMaxLosses(event.target.value)} className="field" inputMode="numeric" /></div></label></div>
          <div className="my-6 h-px bg-white/[0.06]" />
          <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-2xl border border-white/[0.07] bg-[#0b111f] p-4"><div className="flex items-center justify-between"><span className="text-xs text-slate-400">Max session risk</span><span className="text-xs font-bold text-amber-300">3.10 SOL</span></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5"><div className="h-full w-[38%] rounded-full bg-amber-300" /></div><p className="mt-2 text-[10px] text-slate-600">38% of your 8 SOL safety budget</p></div><div className="rounded-2xl border border-white/[0.07] bg-[#0b111f] p-4"><div className="flex items-center justify-between"><span className="text-xs text-slate-400">Current position</span><span className="text-xs font-bold text-white">0.20 SOL</span></div><div className="mt-3 flex items-center gap-1.5"><span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-400/10 text-[10px] font-bold text-rose-300">L1</span><span className="text-[10px] text-slate-500">Double after a loss</span></div></div></div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><label className="flex cursor-pointer items-center gap-3 text-xs text-slate-400"><button type="button" onClick={() => setDryRun(!dryRun)} className={cn('flex h-6 w-10 items-center rounded-full p-1 transition-colors', dryRun ? 'bg-solana' : 'bg-white/10')}><span className={cn('h-4 w-4 rounded-full bg-[#07111c] transition-transform', dryRun && 'translate-x-4')} /></button> Paper mode {dryRun && <span className="rounded bg-solana/10 px-1.5 py-0.5 text-[9px] font-bold text-solana">SAFE</span>}</label><button onClick={() => setRunning(!running)} className={cn('button-primary sm:min-w-44', running && 'bg-rose-400 text-[#160b10] hover:bg-rose-300')}><span className={cn('h-2 w-2 rounded-full', running ? 'bg-[#160b10]' : 'bg-[#06100e]')} /> {running ? 'Stop bot' : 'Start paper bot'}</button></div>
        </div>
        <div className="panel overflow-hidden p-5 sm:p-6"><div className="mb-6 flex items-center justify-between"><div><p className="text-sm font-bold text-white">Session telemetry</p><p className="mt-1 text-xs text-slate-500">Last 24 hours · paper account</p></div><BarChart3 size={18} className="text-slate-600" /></div><div className="grid grid-cols-2 gap-3"><div className="metric-card"><span className="metric-label">Net P&L</span><span className="mt-2 block text-xl font-black text-solana">+0.84 SOL</span></div><div className="metric-card"><span className="metric-label">Win rate</span><span className="mt-2 block text-xl font-black text-white">68.4%</span></div><div className="metric-card"><span className="metric-label">Trades</span><span className="mt-2 block text-xl font-black text-white">38</span></div><div className="metric-card"><span className="metric-label">Streak</span><span className="mt-2 block text-xl font-black text-amber-300">L1</span></div></div><div className="mt-5 rounded-2xl border border-white/[0.06] bg-[#0b111f] p-4"><div className="flex items-start gap-3"><CircleHelp size={16} className="mt-0.5 shrink-0 text-slate-500" /><p className="text-[11px] leading-5 text-slate-500">Martingale increases exposure after losses. Keep paper mode on until you understand the maximum risk shown above.</p></div></div></div>
      </div>
    </section>
  );
}

export default function Home() {
  const { tokens, selectedId, selectToken, updateToken } = useMarketStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'trending' | 'new' | 'graduated'>('trending');
  const [side, setSide] = useState<TradeSide>('buy');
  const [amount, setAmount] = useState('0.5');
  const [walletConnected, setWalletConnected] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [lastTrade, setLastTrade] = useState<string | null>(null);
  const selected = tokens.find((token) => token.id === selectedId) ?? tokens[0];
  const filteredTokens = useMemo(() => tokens.filter((token) => {
    const matchesSearch = `${token.name} ${token.symbol}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'graduated' ? token.status === 'graduated' : filter === 'new' ? token.created.includes('m') && !token.created.includes('h') : true;
    return matchesSearch && matchesFilter;
  }), [filter, search, tokens]);
  const solAmount = Math.max(0, Number(amount) || 0);
  const estimate = curveTrade(selected, side, solAmount);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const token = useMarketStore.getState().tokens[0];
      if (!token) return;
      const next = Math.min(99.9, token.progress + 0.1);
      useMarketStore.getState().updateToken(token.id, { progress: next, volume: token.volume + 0.02, change: token.change + 0.06, history: [...token.history.slice(-17), Math.min(100, token.history[token.history.length - 1] + 0.8)] });
    }, 6500);
    return () => window.clearInterval(interval);
  }, []);

  const executeTrade = () => {
    if (!walletConnected || solAmount <= 0) return;
    const nextHistory = [...selected.history.slice(-17), Math.min(100, Math.max(2, selected.history[selected.history.length - 1] + (side === 'buy' ? 2.3 : -1.4)))];
    updateToken(selected.id, { supply: estimate.nextSupply, price: estimate.nextPrice, marketCap: Math.max(0.5, estimate.nextPrice * estimate.nextSupply / 1000), volume: selected.volume + solAmount, holders: side === 'buy' ? selected.holders + 1 : selected.holders, progress: Math.min(100, selected.progress + solAmount / 2.7), history: nextHistory, change: selected.change + (side === 'buy' ? 1.4 : -0.8) });
    setLastTrade(`${side === 'buy' ? 'Bought' : 'Sold'} ${estimate.tokenAmount.toFixed(2)} ${selected.symbol}`);
    window.setTimeout(() => setLastTrade(null), 3000);
  };

  return (
    <main className="min-h-screen bg-[#050914] text-slate-200">
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#050914]/90 backdrop-blur-xl"><div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8"><Logo /><nav className="hidden items-center gap-1 md:flex"><a className="nav-link nav-link-active" href="#launchpad"><LayoutGrid size={15} /> Launchpad</a><a className="nav-link" href="#activity"><LineChart size={15} /> Activity</a><a className="nav-link" href="#martingale"><Bot size={15} /> Martingale Bot</a></nav><div className="flex items-center gap-2"><a href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub" className="hidden rounded-xl p-2.5 text-slate-500 transition-colors hover:bg-white/5 hover:text-white sm:block"><Github size={17} /></a><button onClick={() => setWalletConnected(!walletConnected)} className={cn('button-wallet', walletConnected && 'border-solana/30 bg-solana/10 text-solana')}><Wallet size={15} /> <span className="hidden sm:inline">{walletConnected ? '7fK...m2Q' : 'Connect wallet'}</span><span className="sm:hidden">{walletConnected ? '7fK...' : 'Connect'}</span></button><button onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu" className="rounded-xl border border-white/10 p-2.5 text-slate-400 md:hidden"><Menu size={17} /></button></div></div>{mobileMenu && <div className="border-t border-white/[0.06] bg-[#080d19] px-4 py-3 md:hidden"><a href="#launchpad" onClick={() => setMobileMenu(false)} className="mobile-nav">Launchpad</a><a href="#activity" onClick={() => setMobileMenu(false)} className="mobile-nav">Activity</a><a href="#martingale" onClick={() => setMobileMenu(false)} className="mobile-nav">Martingale Bot</a></div>}</header>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <section className="relative overflow-hidden border-b border-white/[0.06] py-10 sm:py-14"><div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-solana/10 blur-[100px]" /><div className="pointer-events-none absolute right-0 top-10 h-60 w-60 rounded-full bg-sky-400/5 blur-[100px]" /><div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end"><div className="max-w-2xl"><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-solana/15 bg-solana/[0.06] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-solana"><StatusDot /> The fairest launchpad on Solana</div><h1 className="font-display text-[2.7rem] font-black leading-[0.98] tracking-[-0.055em] text-white sm:text-6xl">Trade the next<br /><span className="text-gradient">100x before it starts.</span></h1><p className="mt-5 max-w-lg text-sm leading-6 text-slate-400 sm:text-base">Launch, discover, and trade community tokens on a transparent bonding curve. No presale. No insiders. Just signal.</p><div className="mt-7 flex flex-wrap gap-3"><button onClick={() => setShowCreate(true)} className="button-primary"><Plus size={16} /> Create a token</button><a href="#activity" className="button-secondary"><TrendingUp size={16} /> Explore markets</a></div></div><div className="grid grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-4 lg:mb-1"><StatPill label="Volume 24h" value="$2.84M" accent /><StatPill label="Tokens launched" value="18,492" /><StatPill label="Graduated" value="284" /><StatPill label="Network" value="Solana" accent /></div></div></section>

        <section id="launchpad" className="scroll-mt-24 py-8 sm:py-10"><div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow"><Sparkles size={13} /> Live launch feed</p><h2 className="section-title">Find your next signal</h2></div><button onClick={() => setShowCreate(true)} className="button-secondary self-start sm:self-auto"><Plus size={15} /> Launch token</button></div><div className="grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.55fr)]"><div className="panel overflow-hidden"><div className="flex flex-col gap-3 border-b border-white/[0.06] p-4"><div className="relative"><Search size={15} className="absolute left-3.5 top-3.5 text-slate-600" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tokens" className="field h-11 pl-10" /></div><div className="flex gap-1 overflow-x-auto rounded-xl bg-[#0b111f] p-1"><button onClick={() => setFilter('trending')} className={cn('filter-tab', filter === 'trending' && 'filter-tab-active')}>Trending</button><button onClick={() => setFilter('new')} className={cn('filter-tab', filter === 'new' && 'filter-tab-active')}>New</button><button onClick={() => setFilter('graduated')} className={cn('filter-tab', filter === 'graduated' && 'filter-tab-active')}>Graduated</button></div></div><div className="max-h-[520px] overflow-y-auto">{filteredTokens.length ? filteredTokens.map((token) => <TokenRow key={token.id} token={token} active={token.id === selected.id} onClick={() => selectToken(token.id)} />) : <div className="px-5 py-14 text-center text-sm text-slate-500">No launches match that search.</div>}</div><div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-3"><span className="text-[10px] text-slate-600">Updated moments ago</span><span className="flex items-center gap-1.5 text-[10px] font-semibold text-solana"><StatusDot /> Live feed</span></div></div>

          <div className="panel p-4 sm:p-6"><div className="flex flex-col justify-between gap-4 sm:flex-row"><div className="flex items-center gap-3"><TokenAvatar token={selected} size="lg" /><div><div className="flex items-center gap-2"><h3 className="font-display text-xl font-black tracking-tight text-white">{selected.name}</h3>{selected.status === 'graduated' && <span className="rounded-full bg-solana/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-solana">Graduated</span>}</div><p className="mt-1 text-xs text-slate-500">${selected.symbol} · {selected.tagline}</p><p className="mt-2 text-[10px] text-slate-600">Created by <span className="text-slate-400">{selected.creator}</span> <span className="mx-1">·</span> {selected.created}</p></div></div><div className="flex items-start justify-between gap-3 sm:text-right"><div><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-600">Market cap</p><p className="mt-1 text-xl font-black text-white">{formatSol(selected.marketCap)}</p><p className={cn('mt-1 text-xs font-semibold', selected.change >= 0 ? 'text-solana' : 'text-rose-400')}>{selected.change >= 0 ? '+' : ''}{selected.change.toFixed(1)}% today</p></div><button aria-label="Copy token address" onClick={() => navigator.clipboard?.writeText(selected.id)} className="rounded-xl border border-white/10 p-2.5 text-slate-500 transition-colors hover:border-solana/30 hover:text-solana"><Copy size={15} /></button></div></div><div className="my-6"><Chart token={selected} /></div><div className="mb-6 grid grid-cols-3 gap-3"><div><p className="metric-label">Price</p><p className="mt-1 text-sm font-bold text-white">{formatUsd(selected.price)}</p></div><div><p className="metric-label">Volume</p><p className="mt-1 text-sm font-bold text-white">{formatSol(selected.volume)}</p></div><div><p className="metric-label">Holders</p><p className="mt-1 text-sm font-bold text-white">{formatCompact(selected.holders)}</p></div></div><div className="mb-6"><div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-[0.13em] text-slate-500">Bonding curve progress</span><span className="text-xs font-bold text-solana">{selected.progress.toFixed(1)}%</span></div><div className="h-2 overflow-hidden rounded-full bg-white/[0.07]"><motion.div className="h-full rounded-full bg-solana shadow-[0_0_14px_rgba(20,241,149,0.45)]" animate={{ width: `${selected.progress}%` }} transition={{ type: 'spring', stiffness: 70 }} /></div><div className="mt-2 flex justify-between text-[10px] text-slate-600"><span>{formatSol(selected.marketCap)} raised</span><span>{selected.status === 'graduated' ? 'Liquidity pool live' : 'Graduates at 100 SOL'}</span></div></div><div className="rounded-2xl border border-white/[0.07] bg-[#0b111f] p-4 sm:p-5"><div className="mb-4 flex items-center justify-between"><div className="flex rounded-xl bg-white/[0.04] p-1"><button onClick={() => setSide('buy')} className={cn('trade-tab', side === 'buy' && 'trade-tab-buy')}>Buy</button><button onClick={() => setSide('sell')} className={cn('trade-tab', side === 'sell' && 'trade-tab-sell')}>Sell</button></div><span className="text-[10px] text-slate-600">Balance: {walletConnected ? '4.82 SOL' : '—'}</span></div><div className="relative"><input value={amount} onChange={(event) => setAmount(event.target.value)} className="amount-field" inputMode="decimal" /><span className="absolute right-4 top-4 text-xs font-bold text-slate-500">SOL</span></div><div className="mt-3 flex gap-2"><button onClick={() => setAmount('0.1')} className="amount-chip">0.1</button><button onClick={() => setAmount('0.5')} className="amount-chip">0.5</button><button onClick={() => setAmount('1')} className="amount-chip">1</button><button onClick={() => setAmount('2')} className="amount-chip">Max</button></div><div className="my-4 space-y-2 border-t border-white/[0.06] pt-4"><div className="flex justify-between text-xs"><span className="text-slate-500">You receive</span><span className="font-semibold text-white">{estimate.tokenAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })} {selected.symbol}</span></div><div className="flex justify-between text-xs"><span className="text-slate-500">Price impact</span><span className="font-semibold text-solana">0.42%</span></div><div className="flex justify-between text-xs"><span className="text-slate-500">Network fee</span><span className="font-semibold text-slate-300">~0.000005 SOL</span></div></div><button onClick={walletConnected ? executeTrade : () => setWalletConnected(true)} className={cn('button-primary h-12 w-full', side === 'sell' && 'bg-rose-400 text-[#190b0d] hover:bg-rose-300')}>{walletConnected ? <>{side === 'buy' ? <ArrowUpRight size={17} /> : <ArrowDownToLine size={17} />} {side === 'buy' ? 'Buy' : 'Sell'} ${selected.symbol}</> : <><Wallet size={17} /> Connect wallet to trade</>}</button>{lastTrade && <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-3 text-center text-xs font-semibold text-solana">{lastTrade}</motion.p>}</div></div></div></section>

        <section id="activity" className="scroll-mt-24 border-t border-white/[0.06] py-8 sm:py-10"><div className="mb-5 flex items-end justify-between"><div><p className="eyebrow"><Flame size={13} /> Market pulse</p><h2 className="section-title">Recent activity</h2></div><button className="hidden items-center gap-1 text-xs font-semibold text-slate-500 transition-colors hover:text-white sm:flex">View all <ArrowUpRight size={14} /></button></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[['Buy', 'SURF', '2.40 SOL', '8f...kP', '12s ago', 'buy'], ['Buy', 'ORBIT', '0.80 SOL', '3d...vQ', '34s ago', 'buy'], ['Sell', 'LASER', '1.20 SOL', '9x...Qe', '1m ago', 'sell'], ['Buy', 'WATT', '4.10 SOL', '7f...m2', '2m ago', 'buy']].map(([trade, symbol, value, wallet, ago, type]) => <div key={`${symbol}-${ago}`} className="activity-row"><div className={cn('flex h-8 w-8 items-center justify-center rounded-xl', type === 'buy' ? 'bg-solana/10 text-solana' : 'bg-rose-400/10 text-rose-300')}>{type === 'buy' ? <ArrowUpRight size={15} /> : <ArrowDownToLine size={15} />}</div><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><span className="text-xs font-bold text-white">{trade} ${symbol}</span><span className={cn('text-xs font-bold', type === 'buy' ? 'text-solana' : 'text-rose-300')}>{value}</span></div><div className="mt-1 flex justify-between text-[10px] text-slate-600"><span>{wallet}</span><span>{ago}</span></div></div></div>)}</div></section>

        <MartingalePanel />

        <footer className="mt-10 flex flex-col gap-4 border-t border-white/[0.06] py-8 text-[10px] text-slate-600 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-2"><Logo /><span className="ml-2 hidden text-slate-600 sm:inline">Built for the signal, not the noise.</span></div><div className="flex items-center gap-5"><a href="#" className="transition-colors hover:text-slate-300">Docs</a><a href="#" className="transition-colors hover:text-slate-300">Terms</a><span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-solana" /> All systems operational</span></div></footer>
      </div>
      <AnimatePresence>{showCreate && <CreateTokenModal onClose={() => setShowCreate(false)} />}</AnimatePresence>
    </main>
  );
}
