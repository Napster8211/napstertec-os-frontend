import Link from 'next/link';
import { PortfolioItem } from '@/lib/portfolio';
import Tilt from './Tilt';

export function PortfolioGrid({ items, headingLevel = 'h3' }: { items: PortfolioItem[]; headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel;
  return <div className="grid gap-6 sm:gap-8 md:grid-cols-2">
    {items.map((p, i) => <div key={p.id} className="scroll-reveal min-w-0" style={{ animationDelay: `${Math.min(i, 5) * 60}ms` }}>
      <Tilt className="h-full overflow-hidden">
        {p.imageUrl && <img src={p.imageUrl} alt={p.title} loading="lazy" decoding="async" className="aspect-video w-full object-cover" />}
        <div className="p-5 sm:p-7">
          <Heading className="break-words text-xl font-bold text-white sm:text-2xl">{p.title}</Heading>
          {p.metric && <p className="mt-1 break-words font-semibold text-cyan-300">{p.metric}</p>}
          <p className="mt-3 break-words text-slate-300">{p.summary}</p>
          {p.techStack.length > 0 && <div className="mt-5 flex flex-wrap gap-2">
            {p.techStack.map(t => <span key={t} className="max-w-full break-words rounded-md bg-slate-800 px-3 py-1 text-xs text-slate-300">{t}</span>)}
          </div>}
          {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer noopener" className="mt-5 inline-block break-all font-bold text-blue-400 underline">Visit {p.title}</a>}
        </div>
      </Tilt>
    </div>)}
  </div>;
}

export function PortfolioEmpty({ headingLevel = 'h3' }: { headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel;
  return <div className="scroll-reveal rounded-3xl border border-slate-800 bg-slate-900/40 p-6 text-center sm:p-10">
    <Heading className="text-xl font-bold text-white sm:text-2xl">Case studies are being prepared</Heading>
    <p className="mx-auto mt-3 max-w-xl text-slate-400">
      We only publish work that clients have approved. New case studies are on the way. Tell us what you need and we will show you relevant examples on a call.
    </p>
    <Link href="/contact" className="mt-6 inline-block rounded-full bg-blue-600 px-7 py-3 font-bold text-white hover:bg-blue-500">Start a project</Link>
  </div>;
}

export default function Portfolio({ items, limit = 3 }: { items: PortfolioItem[]; limit?: number }) {
  const shown = items.slice(0, limit);
  return <section id="work" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">Portfolio</p>
        <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl md:text-5xl">Selected work</h2>
      </div>
      {shown.length > 0 && <Link href="/portfolio" className="font-bold text-blue-400 underline">View full portfolio</Link>}
    </div>
    {shown.length ? <PortfolioGrid items={shown} /> : <PortfolioEmpty />}
  </section>;
}
