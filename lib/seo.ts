import type { Metadata } from 'next';
import { services } from '@/lib/services';
import { faqItems } from '@/lib/faq';

export const SITE_URL = 'https://www.napstertec.com';
export const SITE_NAME = 'NapsterTec Group';
export const SITE_EMAIL = 'hello@napstertec.com';
export const SITE_PHONE = '+233 59 909 7756';

export const OG_IMAGE = {
  url: `${SITE_URL}/og`,
  width: 1200,
  height: 630,
  type: 'image/png',
  alt: 'NapsterTec Group - We engineer what comes next. Tamale, Ghana.',
};

type PageMeta = {
  title: string;
  description: string;
  /** Path on the public site, for example "/services". Use "/" for the home page. */
  path: string;
};

export function pageMetadata({ title, description, path }: PageMeta): Metadata {
  const url = path === '/' ? SITE_URL : `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'en_GH',
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}

export const publicPages = [
  { path: '/', changeFrequency: 'monthly' as const, priority: 1 },
  { path: '/services', changeFrequency: 'monthly' as const, priority: 0.9 },
  { path: '/portfolio', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/about', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/contact', changeFrequency: 'yearly' as const, priority: 0.8 },
];

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/logo.png`,
    },
    email: SITE_EMAIL,
    telephone: SITE_PHONE,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Tamale',
      addressRegion: 'Northern Region',
      addressCountry: 'GH',
    },
    areaServed: 'Worldwide',
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: SITE_PHONE,
        email: SITE_EMAIL,
        contactType: 'customer service',
        availableLanguage: ['English'],
      },
    ],
  };
}

export function faqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function servicesJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': services.map((service) => ({
      '@type': 'Service',
      name: service.title,
      description: service.summary,
      url: `${SITE_URL}/services#${service.slug}`,
      areaServed: 'Worldwide',
      provider: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: SITE_URL,
      },
    })),
  };
}
