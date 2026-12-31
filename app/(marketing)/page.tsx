import type { Metadata } from 'next';
import Link from 'next/link';
import Hero from '@/components/site/Hero';
import Services from '@/components/site/Services';
import Stats from '@/components/site/Stats';
import Portfolio from '@/components/site/Portfolio';
import { getPortfolio } from '@/lib/portfolio';
import { pageMetadata } from '@/lib/seo';

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: 'NapsterTec Group | Software, AI and web systems',
  description: 'NapsterTec Group builds web systems, AI automation and telecom and logistics technology in Tamale, Ghana for clients worldwide.',
  path: '/',
});

export default async function HomePage() {
  const items = await getPortfolio();
  return <>
    <Hero hasWork={items.length > 0} />
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <h2 className="mb-10 text-3xl font-extrabold text-white sm:text-4xl md:text-5xl">What we build</h2>
      <Services />
      <div className="mt-12 flex flex-wrap gap-4">
        <Link href="/services" className="rounded-full border border-slate-600 px-7 py-3.5 font-bold text-slate-200 hover:border-cyan-300">See service details</Link>
        <Link href="/contact" className="rounded-full bg-blue-600 px-7 py-3.5 font-bold text-white hover:bg-blue-500">Start a project</Link>
      </div>
    </section>
    <Stats />
    <Portfolio items={items} limit={3} />
    <section className="mx-4 my-16 rounded-3xl bg-[linear-gradient(135deg,#0b2a55,#020617)] px-4 py-12 text-center sm:mx-6 sm:my-24 sm:px-6 sm:py-20">
      <h2 className="text-2xl font-extrabold text-white sm:text-3xl md:text-5xl">Have a system in mind?</h2>
      <Link href="/contact" className="mt-8 inline-block rounded-full bg-blue-600 px-8 py-4 font-bold text-white hover:bg-blue-500">Start a project</Link>
    </section>
  </>;
}
