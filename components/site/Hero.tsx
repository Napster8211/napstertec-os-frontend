"use client";
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Component, ReactNode } from 'react';

const poster = <div className="grid h-full place-items-center text-8xl font-black text-slate-200 drop-shadow-[0_0_40px_#1E90FF]">NT</div>;
const Scene = dynamic(() => import('./Scene'), { ssr: false, loading: () => poster });
class Fallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? poster : this.props.children; }
}

export default function Hero({ hasWork }: { hasWork: boolean }) {
  return <section className="relative -mt-20 flex min-h-svh flex-col overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#0b2a55_0%,#020617_65%)] px-6 pt-24 pb-12">
    <div className="h-[42svh] w-full md:h-[44svh]"><Fallback><Scene /></Fallback></div>
    <div className="mx-auto max-w-3xl text-center">
      <h1 className="rise text-4xl font-extrabold tracking-tight text-white md:text-7xl">We engineer what comes next.</h1>
      <p className="rise mx-auto mt-5 max-w-xl text-lg text-slate-300 [animation-delay:.15s]">NapsterTec Group builds web systems, AI automation and infrastructure from Ghana for the world.</p>
      <div className="rise mt-8 flex flex-wrap justify-center gap-4 [animation-delay:.3s]">
        <Link href="/contact" className="rounded-full bg-blue-600 px-7 py-3.5 font-bold text-white shadow-[0_0_30px_#1E90FF66] hover:bg-blue-500">Start a project</Link>
        {hasWork && <Link href="#work" className="rounded-full border border-slate-600 px-7 py-3.5 font-bold text-slate-200 hover:border-cyan-300">See our work</Link>}
      </div>
    </div>
  </section>;
}
