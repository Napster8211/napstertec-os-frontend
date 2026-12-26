"use client";
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const links = [['Home', '/'], ['Services', '/services'], ['About', '/about'], ['Contact', '/contact']];

export default function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const items = links.map(([name, href]) => <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={path === href ? 'page' : undefined}
    className={`rounded-full px-4 py-2 font-semibold ${path === href ? 'bg-blue-600/20 text-cyan-200' : 'text-slate-300 hover:text-white'}`}>{name}</Link>);
  return <header className="fixed inset-x-0 top-3 z-50 px-3">
    <nav className="mx-auto max-w-3xl rounded-3xl border border-slate-700/60 bg-slate-950/70 p-2 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 pl-2 font-extrabold text-white"><Image src="/logo.png" alt="" width={34} height={34} />NapsterTec</Link>
        <div className="hidden gap-1 md:flex">{items}</div>
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="px-4 py-2 font-semibold text-slate-200 md:hidden">{open ? 'Close' : 'Menu'}</button>
      </div>
      {open && <div className="flex flex-col gap-1 pt-2 md:hidden">{items}</div>}
    </nav>
  </header>;
}
