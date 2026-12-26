"use client";
import { ReactNode, PointerEvent } from 'react';

export default function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(900px) rotateX(${(.5 - y) * 8}deg) rotateY(${(x - .5) * 8}deg)`;
    el.style.setProperty('--x', `${x * 100}%`); el.style.setProperty('--y', `${y * 100}%`);
  };
  return <div onPointerMove={move} onPointerLeave={e => { e.currentTarget.style.transform = ''; }}
    className={`rounded-3xl border border-slate-800 bg-[radial-gradient(circle_at_var(--x,50%)_var(--y,0%),#1e90ff26,#0b1224_55%)] transition-transform duration-200 hover:border-blue-500/50 ${className}`}>{children}</div>;
}
