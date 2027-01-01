import type { Metadata } from 'next';
import Link from 'next/link';
import { PortfolioEmpty, PortfolioGrid } from '@/components/site/Portfolio';
import { getPortfolio } from '@/lib/portfolio';
import { pageJsonLd, pageMetadata, serializeJsonLd } from '@/lib/seo';

export const revalidate = 60;

const pageSeo = {
  title: 'Custom Software Portfolio | NapsterTec Group',
  description: 'See the custom software projects and integrations built by NapsterTec Group in Tamale, Ghana for clients in Ghana and worldwide.',
  path: '/portfolio',
};

export const metadata: Metadata = pageMetadata(pageSeo);

export default async function PortfolioPage() {
  const items = await getPortfolio();
  const jsonLd = serializeJsonLd(pageJsonLd(pageSeo));
  return <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    <header className="scroll-reveal max-w-3xl">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">Portfolio</p>
      <h1 className="mt-3 text-4xl font-extrabold text-white sm:text-5xl md:text-6xl">Work we have shipped</h1>
      <p className="mt-5 text-lg text-slate-400">
        These custom software projects in Ghana and for clients abroad were delivered by our team. We publish a project here only after the client approves it. To see what we can build for you, read our <Link href="/services" className="text-blue-400 underline">services</Link>.
      </p>
    </header>

    <div className="mt-12 sm:mt-16">
      {items.length > 0 ? <PortfolioGrid items={items} headingLevel="h2" /> : <PortfolioEmpty headingLevel="h2" />}
    </div>

    <section className="scroll-reveal mt-16 rounded-3xl border border-slate-800 bg-[linear-gradient(135deg,#0b2a55,#020617)] px-5 py-10 text-center sm:px-8 sm:py-14">
      <h2 className="text-2xl font-extrabold text-white sm:text-3xl">Want a system like this?</h2>
      <p className="mx-auto mt-3 max-w-xl text-slate-300">Tell us what your team needs. We will reply with a clear plan and timeline.</p>
      <Link href="/contact" className="mt-7 inline-block rounded-full bg-blue-600 px-8 py-4 font-bold text-white hover:bg-blue-500">Start a project</Link>
    </section>
  </div>;
}
