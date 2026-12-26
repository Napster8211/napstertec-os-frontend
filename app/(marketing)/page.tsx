import Link from 'next/link';
import Hero from '@/components/site/Hero';
import Services from '@/components/site/Services';
import Portfolio from '@/components/site/Portfolio';
import { getPortfolio } from '@/lib/portfolio';

export const revalidate = 60;

export default async function HomePage() {
  const items = await getPortfolio();
  return <>
    <Hero hasWork={items.length > 0} />
    <section className="mx-auto max-w-6xl px-6 py-24">
      <h2 className="mb-10 text-4xl font-extrabold text-white md:text-5xl">What we build</h2>
      <Services />
    </section>
    <Portfolio items={items} />
    <section className="mx-6 my-24 rounded-3xl bg-[linear-gradient(135deg,#0b2a55,#020617)] px-6 py-20 text-center">
      <h2 className="text-3xl font-extrabold text-white md:text-5xl">Have a system in mind?</h2>
      <Link href="/contact" className="mt-8 inline-block rounded-full bg-blue-600 px-8 py-4 font-bold text-white hover:bg-blue-500">Start a project</Link>
    </section>
  </>;
}
