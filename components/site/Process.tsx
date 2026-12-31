import { processSteps } from '@/lib/services';

export default function Process() {
  return <section className="scroll-reveal">
    <h2 className="text-2xl font-extrabold text-white sm:text-3xl">How a project runs</h2>
    <p className="mt-2 max-w-2xl text-slate-400">Every project follows the same simple steps, so you always know what comes next.</p>
    <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {processSteps.map((step, i) => <li key={step.title} className="scroll-reveal min-w-0 rounded-2xl border border-slate-800 bg-slate-900/40 p-5" style={{ animationDelay: `${i * 60}ms` }}>
        <span className="text-sm font-bold text-blue-400">Step {i + 1}</span>
        <h3 className="mt-1 text-lg font-bold text-white">{step.title}</h3>
        <p className="mt-2 text-sm text-slate-400">{step.text}</p>
      </li>)}
    </ol>
  </section>;
}
