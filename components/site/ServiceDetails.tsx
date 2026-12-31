import Link from 'next/link';
import { Service } from '@/lib/services';

export default function ServiceDetails({ service, index }: { service: Service; index: number }) {
  return <article id={service.slug} className="scroll-reveal scroll-mt-28 rounded-3xl border border-slate-800 bg-slate-900/40 p-5 transition-colors hover:border-blue-500/40 sm:p-8">
    <div className="grid gap-8 lg:grid-cols-5 lg:gap-10">
      <div className="min-w-0 lg:col-span-2">
        <span className="text-sm font-bold tracking-widest text-blue-400">{String(index + 1).padStart(2, '0')}</span>
        <h2 className="mt-2 break-words text-2xl font-extrabold text-white sm:text-3xl">{service.title}</h2>
        <p className="mt-3 text-slate-300">{service.summary}</p>
        <p className="mt-4 text-sm text-slate-400"><span className="font-semibold text-slate-300">Best for:</span> {service.bestFor}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {service.tags.map(tag => <span key={tag} className="rounded-full border border-cyan-300/40 bg-slate-950/90 px-4 py-1.5 text-sm font-semibold text-cyan-200">{tag}</span>)}
        </div>
        <Link href="/contact" className="mt-6 inline-block rounded-full bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-500">Start a project</Link>
      </div>
      <div className="min-w-0 lg:col-span-3">
        <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">What it includes</h3>
        <ul className="mt-4 space-y-3">
          {service.includes.map(point => <li key={point} className="flex gap-3 text-slate-200">
            <svg aria-hidden viewBox="0 0 20 20" className="mt-1 h-4 w-4 shrink-0 text-cyan-300" fill="none" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M4 10.5l4 4 8-9" /></svg>
            <span className="min-w-0 break-words">{point}</span>
          </li>)}
        </ul>
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-cyan-300">What you get</h3>
            <p className="mt-2 break-words text-sm text-slate-300">{service.outcome}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-cyan-300">Typical timeline</h3>
            <p className="mt-2 break-words text-sm text-slate-300">{service.timeline}</p>
          </div>
        </div>
      </div>
    </div>
  </article>;
}
