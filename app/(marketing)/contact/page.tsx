import type { Metadata } from 'next';
import ContactForm from '@/components/site/ContactForm';
import { pageJsonLd, pageMetadata, serializeJsonLd } from '@/lib/seo';

const pageSeo = {
  title: 'Start a Software Project in Ghana | NapsterTec Group',
  description: 'Start a software project in Ghana with NapsterTec Group. Email hello@napstertec.com, call or use WhatsApp, or send the form for a written quote.',
  path: '/contact',
};

export const metadata: Metadata = pageMetadata(pageSeo);

export default function ContactPage() {
  const jsonLd = serializeJsonLd(pageJsonLd(pageSeo));
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    <ContactForm />
  </>;
}
