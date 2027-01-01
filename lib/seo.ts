import type { Metadata } from 'next';
import { services } from '@/lib/services';
import { faqItems } from '@/lib/faq';

export const SITE_URL = 'https://www.napstertec.com';
export const SITE_NAME = 'NapsterTec Group';
export const SITE_EMAIL = 'hello@napstertec.com';
export const SITE_PHONE = '+233 59 909 7756';

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const FOUNDER_ID = `${SITE_URL}/about#sayibu-alabani`;
export const FOUNDER_NAME = 'Sayibu Alabani';
export const FOUNDER_TITLE = 'Founder and Group CEO';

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

const PAGE_LABELS: Record<string, string> = {
  '/': 'Home',
  '/services': 'Services',
  '/portfolio': 'Portfolio',
  '/about': 'About',
  '/contact': 'Contact',
};

export function pageUrl(path: string): string {
  return path === '/' ? SITE_URL : `${SITE_URL}${path}`;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function pageMetadata({ title, description, path }: PageMeta): Metadata {
  const url = pageUrl(path);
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
    '@graph': [
      {
        '@type': 'Organization',
        '@id': ORGANIZATION_ID,
        name: SITE_NAME,
        url: SITE_URL,
        description:
          'NapsterTec Group is a software company in Tamale, Northern Region, Ghana. We build web systems, AI automation, telecom APIs and logistics software for clients worldwide.',
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/logo.png`,
        },
        founder: {
          '@id': FOUNDER_ID,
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
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: 'en',
        publisher: {
          '@id': ORGANIZATION_ID,
        },
      },
      {
        '@type': 'Person',
        '@id': FOUNDER_ID,
        name: FOUNDER_NAME,
        jobTitle: FOUNDER_TITLE,
        url: `${SITE_URL}/about`,
        image: `${SITE_URL}/team/napster.jpg`,
        worksFor: {
          '@id': ORGANIZATION_ID,
        },
      },
    ],
  };
}

export function webPageJsonLd({ title, description, path }: PageMeta) {
  const url = pageUrl(path);
  return {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: 'en',
    isPartOf: {
      '@id': WEBSITE_ID,
    },
    about: {
      '@id': ORGANIZATION_ID,
    },
  };
}

export function breadcrumbJsonLd({ path, title }: PageMeta) {
  if (path === '/') return null;
  const url = pageUrl(path);
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: PAGE_LABELS['/'],
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: PAGE_LABELS[path] || title,
        item: url,
      },
    ],
  };
}

export function pageJsonLd(meta: PageMeta) {
  const graph: Record<string, unknown>[] = [webPageJsonLd(meta)];
  const breadcrumb = breadcrumbJsonLd(meta);
  if (breadcrumb) graph.push(breadcrumb);
  return {
    '@context': 'https://schema.org',
    '@graph': graph,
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
      '@id': `${SITE_URL}/services#${service.slug}`,
      name: service.title,
      serviceType: service.title,
      description: service.summary,
      url: `${SITE_URL}/services#${service.slug}`,
      areaServed: 'Worldwide',
      provider: {
        '@id': ORGANIZATION_ID,
      },
    })),
  };
}
