"use client";
import Image from 'next/image';
import { PointerEvent, useEffect, useRef, useState } from 'react';

type Props = { name: string; role: string; bio?: string; image?: string };

// Local static assets (/team/...) can use the image optimizer.
// API photo routes (/api/public/team/:id/photo) and external URLs are served as-is
// so the optimizer does not reject them.
const canOptimize = (src: string) => src.startsWith('/') && !src.startsWith('/api/');

export default function TeamBadge({ name, role, bio, image }: Props) {
  const hang = useRef<HTMLDivElement>(null);
  const s = useRef({ angle: 0, speed: 0, drag: false, startX: 0, moved: 0, frame: 0 });
  const [flipped, setFlipped] = useState(false);
  const paint = () => { if (hang.current) hang.current.style.transform = `rotate(${s.current.angle}deg) rotateY(${s.current.angle * 1.2}deg)`; };

  // Damped pendulum: runs only while the badge is still swinging
  const swing = () => {
    const p = s.current;
    cancelAnimationFrame(p.frame);
    const tick = () => {
      p.speed = (p.speed - p.angle * .02) * .96;
      p.angle += p.speed; paint();
      if (Math.abs(p.angle) + Math.abs(p.speed) > .05) p.frame = requestAnimationFrame(tick);
    };
    p.frame = requestAnimationFrame(tick);
  };
  useEffect(() => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { s.current.angle = 12; swing(); }
    const p = s.current;
    return () => cancelAnimationFrame(p.frame);
  }, []);

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    const p = s.current; cancelAnimationFrame(p.frame);
    p.drag = true; p.startX = e.clientX - p.angle * 6; p.moved = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
    const p = s.current; if (!p.drag) return;
    const next = Math.max(-35, Math.min(35, (e.clientX - p.startX) / 6));
    p.moved += Math.abs(next - p.angle); p.speed = next - p.angle; p.angle = next; paint();
  };
  const up = () => { if (s.current.drag) { s.current.drag = false; swing(); } };

  const unoptimized = !image || !canOptimize(image);

  return <div className="flex flex-col items-center [perspective:1000px]">
    <div ref={hang} className="flex origin-top flex-col items-center [transform-style:preserve-3d]">
      <div className="h-24 w-3 bg-gradient-to-b from-blue-900 to-blue-500" />
      <div className="z-10 -mb-2 h-4 w-10 rounded bg-slate-300" />
      <button type="button" aria-pressed={flipped} aria-label={`${name}: ${flipped ? 'hide' : 'show'} profile`}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onClick={() => { if (s.current.moved < 2) setFlipped(f => !f); s.current.moved = 0; }}
        className="group relative h-[420px] w-[270px] cursor-grab touch-pan-y select-none text-left active:cursor-grabbing">
        <div className={`relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d] ${flipped ? '[transform:rotateY(180deg)]' : ''}`}>
          <div className="absolute inset-0 overflow-hidden rounded-3xl border border-blue-400/40 bg-slate-900 shadow-[0_20px_60px_#1e90ff33] [backface-visibility:hidden]">
            {image ? <>
              <Image src={image} alt={name} fill sizes="270px" draggable={false} unoptimized={unoptimized} className="object-cover object-top" />
              <div className="reveal absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100 group-active:opacity-100 group-focus-visible:opacity-100">
                <Image src={image} alt="" fill sizes="270px" draggable={false} unoptimized={unoptimized} className="object-cover object-top [filter:grayscale(1)_sepia(1)_hue-rotate(170deg)_saturate(5)_contrast(1.3)]" />
                <div className="circuit absolute inset-0" />
              </div>
            </> : <div className="grid h-full place-items-center text-7xl font-black text-blue-500">{name.charAt(0)}</div>}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent p-5 pt-16">
              <p className="text-lg font-extrabold text-white">{name}</p>
              <p className="text-sm font-semibold text-cyan-300">{role}</p>
            </div>
          </div>
          <div className="absolute inset-0 overflow-y-auto rounded-3xl border border-cyan-300/40 bg-slate-950 p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <p className="font-extrabold text-white">{name}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{bio || role}</p>
          </div>
        </div>
      </button>
    </div>
  </div>;
}
