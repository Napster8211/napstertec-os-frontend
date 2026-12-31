import Counter from './Counter';

const stats = [
  { to: 4, suffix: '', label: 'core services' },
  { to: 100, suffix: '%', label: 'custom-built systems' },
  { to: 0, suffix: '', label: 'generic templates' },
];

export default function Stats() {
  return <section aria-label="NapsterTec in numbers" className="mx-auto max-w-6xl px-4 sm:px-6">
    <div className="scroll-reveal grid grid-cols-3 gap-3 rounded-3xl border border-slate-800 bg-slate-900/40 px-3 py-6 sm:gap-6 sm:px-8 sm:py-8">
      {stats.map(s => <div key={s.label} className="flex min-w-0 flex-col items-center text-center">
        <span className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          <Counter to={s.to} suffix={s.suffix} label={s.label} />
        </span>
        <span className="mt-1 text-xs text-slate-400 sm:text-sm">{s.label}</span>
      </div>)}
    </div>
  </section>;
}
