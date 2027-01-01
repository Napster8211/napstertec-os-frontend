import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-static';

const body = `# NapsterTec Group

NapsterTec Group is a software company in Tamale, Northern Region, Ghana. Founder and Group CEO: Sayibu Alabani. The company works with clients in Ghana and worldwide.

## Services

- Enterprise web systems: full-stack web applications, client portals, admin dashboards and REST APIs.
- AI and automation: workflow automation, AI assistants and chat agents, trading bots and alert systems.
- Telecom and API infrastructure: USSD and SMS flows, mobile money and card payment integrations, airtime and data bundle APIs, API gateways.
- Logistics technology: shipment tracking, inventory automation, and sourcing and supplier order management.
- Also available: cybersecurity and OSINT audit, and consultation.

## Contact

Email: hello@napstertec.com
Phone and WhatsApp: +233 59 909 7756
WhatsApp link: https://wa.me/233599097756
Location: Tamale, Northern Region, Ghana

## Pages

- Home: ${SITE_URL}/
- Services: ${SITE_URL}/services
- Portfolio: ${SITE_URL}/portfolio
- About: ${SITE_URL}/about
- Contact: ${SITE_URL}/contact
`;

export function GET() {
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
