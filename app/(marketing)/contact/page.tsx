import type { Metadata } from 'next';
import ContactForm from '@/components/site/ContactForm';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Contact | NapsterTec Group',
  description: 'Contact NapsterTec Group in Tamale, Ghana. Email hello@napstertec.com, call or use WhatsApp, or send the form to start a project.',
  path: '/contact',
});

export default function ContactPage() {
  return <ContactForm />;
}
