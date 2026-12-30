"use client";

import { Rocket } from 'lucide-react';

export default function DeploymentsModule() {
  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="border-b border-slate-800/60 pb-6">
          <h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold text-white sm:text-3xl">
            <Rocket className="text-purple-500" size={28} />
            Deployments
          </h1>
        </header>

        <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-6">
          <p className="text-sm leading-6 text-slate-400">
            Deployment tracking is not connected yet. No deployment data is available in NapsterTec OS.
          </p>
        </section>
      </div>
    </div>
  );
}
