import { PortfolioItem } from '@/lib/portfolio';
import Tilt from './Tilt';

export default function Portfolio({ items }: { items: PortfolioItem[] }) {
  if (!items.length) return null;
  return <section id="work" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24">
    <h2 className="mb-12 text-4xl font-extrabold text-white md:text-5xl">Selected work</h2>
    <div className="grid gap-8 md:grid-cols-2">{items.map((p, i) => <Tilt key={p.id} className={`overflow-hidden ${i === 0 ? 'md:col-span-2' : ''}`}>
      {p.imageUrl && <img src={p.imageUrl} alt={p.title} loading="lazy" className={`w-full object-cover ${i === 0 ? 'aspect-video md:aspect-[21/9]' : 'aspect-video'}`} />}
      <div className="p-7">
        <h3 className="text-2xl font-bold text-white">{p.title}</h3>
        {p.metric && <p className="mt-1 font-semibold text-cyan-300">{p.metric}</p>}
        <p className="mt-3 text-slate-300">{p.summary}</p>
        <div className="mt-5 flex flex-wrap gap-2">{p.techStack.map(t => <span key={t} className="rounded-md bg-slate-800 px-3 py-1 text-xs text-slate-300">{t}</span>)}</div>
        {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer" className="mt-5 inline-block font-bold text-blue-400 underline">Visit {p.title}</a>}
      </div>
    </Tilt>)}</div>
  </section>;
}
