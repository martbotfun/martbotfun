'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const path = usePathname();
  const menus = [
    { href: '/', label: '🏠 Home' },
    { href: '/bonding', label: '🚀 Bonding Curve' },
    { href: '/bot', label: '🤖 Trading Bot' },
    { href: '/create', label: '➕ Create Token' },
    { href: '/portfolio', label: '👛 Portfolio' },
  ];
  return (
    <nav className="sticky top-0 z-50 bg-black/90 backdrop-blur border-b border-white/10 px-4 py-3 flex gap-2 overflow-x-auto">
      {menus.map(m => (
        <Link key={m.href} href={m.href} className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-bold ${path === m.href ? 'bg-green-500 text-black' : 'bg-white/10 text-white'}`}>
          {m.label}
        </Link>
      ))}
    </nav>
  );
}
