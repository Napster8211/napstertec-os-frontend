import type { Metadata } from 'next';
import ContactForm from '@/components/site/ContactForm';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Start a Software Project in Ghana | NapsterTec Group',
  description: 'Start a software project in Ghana with NapsterTec Group. Email hello@napstertec.com, call or use WhatsApp, or send the form for a written quote.',
  path: '/contact',
});

export default function ContactPage() {
  return <ContactForm />;
}
