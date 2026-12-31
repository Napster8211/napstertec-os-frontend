"use client";
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const links = [['Home', '/'], ['Services', '/services'], ['Portfolio', '/portfolio'], ['About', '/about'], ['Contact', '/contact']];

export default function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const items = links.map(([name, href]) => <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={path === href ? 'page' : undefined}
    className={`rounded-full px-4 py-2 font-semibold ${path === href ? 'bg-blue-600/20 text-cyan-200' : 'text-slate-300 hover:text-white'}`}>{name}</Link>);
  return <header className="fixed inset-x-0 top-3 z-50 px-3">
    <nav className="mx-auto max-w-3xl rounded-3xl border border-slate-700/60 bg-slate-950/70 p-2 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1">
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex items-center rounded-full p-2 text-slate-200 md:hidden">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <Link href="/" className="flex items-center gap-2 pl-1 font-extrabold text-white md:pl-2"><Image src="/logo.png" alt="" width={34} height={34} />NapsterTec</Link>
        </div>
        <div className="hidden gap-1 md:flex">{items}</div>
      </div>
      {open && <div className="flex flex-col gap-1 pt-2 md:hidden">{items}</div>}
    </nav>
  </header>;
}
