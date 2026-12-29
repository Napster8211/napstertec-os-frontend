"use client";
import { useState } from 'react';
import Link from 'next/link';

const services = [
  ['Enterprise web systems', 'Full-stack applications for heavy business logic and real-time data.', ['Portals', 'Dashboards', 'APIs']],
  ['AI and automation', 'Workflow pipelines, trading bots and AI integrations that remove manual work.', ['Agents', 'Pipelines', 'Bots']],
  ['Telecom and API infrastructure', 'Data routing and payment gateway integrations built for reliability.', ['Payments', 'Routing', 'Messaging']],
  ['Logistics technology', 'Supply chain dashboards, inventory automation and sourcing platforms.', ['Inventory', 'Sourcing', 'Tracking']],
] as const;

export default function Services() {
  const [active, setActive] = useState(0);
  return <div className="grid items-center gap-10 lg:grid-cols-2">
    <ul>{services.map(([title, text], i) => <li key={title} className="border-b border-slate-800">
      <button onClick={() => setActive(i)} onMouseEnter={() => setActive(i)} aria-expanded={active === i} className={`w-full py-5 text-left text-2xl font-bold md:text-3xl ${active === i ? 'text-white' : 'text-slate-500'}`}>{title}</button>
      {active === i && <p className="rise pb-5 text-slate-300">{text}</p>}
    </li>)}</ul>
    <div className="relative flex min-h-[26rem] flex-col items-center justify-center gap-8 overflow-hidden [perspective:900px]">
      <div className="grid h-56 w-56 shrink-0 place-items-center md:h-64 md:w-64">
        <div className="orbit relative size-56 md:size-64" style={{ animationDuration: `${20 - active * 3}s` }}>
          {[0, 60, 120].map(d => <div key={d} className="absolute inset-0 rounded-full border border-blue-500/50" style={{ transform: `rotateY(${d}deg) rotateX(${active * 20}deg)` }} />)}
        </div>
      </div>
      <div key={active} className="rise relative z-10 flex flex-col items-center gap-4">
        <div className="flex flex-wrap justify-center gap-3">
          {services[active][2].map(tag => <span key={tag} className="rounded-full border border-cyan-300/40 bg-slate-950/90 px-5 py-2 font-semibold text-cyan-200">{tag}</span>)}
        </div>
        <Link href="/contact" className="text-sm text-slate-300 underline">Discuss this service</Link>
      </div>
    </div>
  </div>;
}
