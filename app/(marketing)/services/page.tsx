import type { Metadata } from 'next';
import Link from 'next/link';
import Services from '@/components/site/Services';
import ServiceDetails from '@/components/site/ServiceDetails';
import Process from '@/components/site/Process';
import { services } from '@/lib/services';
import { faqItems } from '@/lib/faq';
import { faqJsonLd, pageJsonLd, pageMetadata, serializeJsonLd, servicesJsonLd } from '@/lib/seo';

const pageSeo = {
  title: 'Web, AI and Telecom Development Services | NapsterTec Group',
  description: 'NapsterTec Group provides web, AI and telecom development services: custom web systems, automation, API and payment integration, logistics software.',
  path: '/services',
};

export const metadata: Metadata = pageMetadata(pageSeo);

export default function ServicesPage() {
  const jsonLd = serializeJsonLd(servicesJsonLd());
  const faqLd = serializeJsonLd(faqJsonLd());
  const pageLd = serializeJsonLd(pageJsonLd(pageSeo));
  return <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: pageLd }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqLd }} />
    <header className="scroll-reveal max-w-3xl">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">Services</p>
      <h1 className="mt-3 text-4xl font-extrabold text-white sm:text-5xl md:text-6xl">Web, AI and telecom development services</h1>
      <p className="mt-5 text-lg text-slate-400">
        We design, build and launch four kinds of systems for clients in Ghana and around the world: custom web application development, AI automation for business, telecom API integration and logistics software development. Every project is scoped and priced after a short discovery call, so you only pay for what you need.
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

    <section id="faq" aria-labelledby="faq-heading" className="scroll-reveal mt-16 sm:mt-24">
      <h2 id="faq-heading" className="text-2xl font-extrabold text-white sm:text-3xl">Frequently asked questions</h2>
      <div className="mt-8 space-y-6">
        {faqItems.map((item) => (
          <div key={item.question} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 sm:p-6">
            <h3 className="text-lg font-bold text-white sm:text-xl">{item.question}</h3>
            <p className="mt-3 text-slate-300">{item.answer}</p>
          </div>
        ))}
      </div>
      <p className="mt-8 text-slate-300">
        Ready to start? <Link href="/contact" className="font-bold text-blue-400 underline">Start a software project in Ghana</Link> and tell us what you need.
      </p>
    </section>
  </div>;
}
