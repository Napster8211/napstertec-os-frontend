import type { Metadata } from 'next';
import Link from 'next/link';
import Hero from '@/components/site/Hero';
import Services from '@/components/site/Services';
import Stats from '@/components/site/Stats';
import Portfolio from '@/components/site/Portfolio';
import { getPortfolio } from '@/lib/portfolio';
import { pageJsonLd, pageMetadata, serializeJsonLd } from '@/lib/seo';

export const revalidate = 60;

const pageSeo = {
  title: 'Software Company in Tamale, Ghana | NapsterTec Group',
  description: 'NapsterTec Group is a software company in Tamale, Ghana. We build web systems, AI automation, telecom APIs and logistics software for clients worldwide.',
  path: '/',
};

export const metadata: Metadata = pageMetadata(pageSeo);

export default async function HomePage() {
  const items = await getPortfolio();
  const jsonLd = serializeJsonLd(pageJsonLd(pageSeo));
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    <Hero hasWork={items.length > 0} />
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <h2 className="mb-4 text-3xl font-extrabold text-white sm:text-4xl md:text-5xl">What we build</h2>
      <p className="mb-10 max-w-2xl text-slate-400">
        As a software company in Northern Region Ghana, we build custom web applications, AI automation, telecom APIs and logistics software. Read our <Link href="/services" className="text-blue-400 underline">services</Link> or see our <Link href="/portfolio" className="text-blue-400 underline">selected work</Link>.
      </p>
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
