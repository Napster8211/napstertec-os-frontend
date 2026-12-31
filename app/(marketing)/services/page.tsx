import type { Metadata } from 'next';
import Link from 'next/link';
import Services from '@/components/site/Services';
import ServiceDetails from '@/components/site/ServiceDetails';
import Process from '@/components/site/Process';
import { services } from '@/lib/services';
import { pageMetadata, servicesJsonLd } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Services | NapsterTec Group',
  description: 'Enterprise web systems, AI and automation, telecom and API infrastructure, and logistics technology built in Tamale, Ghana.',
  path: '/services',
});

export default function ServicesPage() {
  const jsonLd = JSON.stringify(servicesJsonLd()).replace(/</g, '\\u003c');
  return <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    <header className="scroll-reveal max-w-3xl">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">Services</p>
      <h1 className="mt-3 text-4xl font-extrabold text-white sm:text-5xl md:text-6xl">What we build</h1>
      <p className="mt-5 text-lg text-slate-400">
        We design, build and launch four kinds of systems for clients in Ghana and around the world. Every project is scoped and priced after a short discovery call, so you only pay for what you need.
      </p>
    </header>

    <div className="scroll-reveal mt-12">
      <Services />
    </div>

    <div className="mt-16 space-y-6 sm:mt-24 sm:space-y-8">
      {services.map((service, index) => <ServiceDetails key={service.slug} service={service} index={index} />)}
    </div>

    <div className="mt-16 sm:mt-24">
      <Process />
    </div>

    <section className="scroll-reveal mt-16 rounded-3xl border border-slate-800 bg-[linear-gradient(135deg,#0b2a55,#020617)] px-5 py-10 text-center sm:mt-24 sm:px-8 sm:py-14">
      <h2 className="text-2xl font-extrabold text-white sm:text-3xl">Not sure which service fits?</h2>
      <p className="mx-auto mt-3 max-w-xl text-slate-300">Tell us what slows your team down. We will suggest the smallest system that solves it.</p>
      <Link href="/contact" className="mt-7 inline-block rounded-full bg-blue-600 px-8 py-4 font-bold text-white hover:bg-blue-500">Start a project</Link>
    </section>
  </div>;
}
