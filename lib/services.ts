export type Service = {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  includes: string[];
  outcome: string;
  timeline: string;
  bestFor: string;
};

export const services: Service[] = [
  {
    slug: 'enterprise-web-systems',
    title: 'Enterprise web systems',
    summary: 'Full-stack applications for heavy business logic and real-time data.',
    tags: ['Portals', 'Dashboards', 'APIs'],
    bestFor: 'Teams who have outgrown spreadsheets, WhatsApp threads and off-the-shelf tools.',
    includes: [
      'Client portals and admin dashboards shaped around your real workflow',
      'Secure sign-in with roles and permissions for staff, partners and clients',
      'Database design and REST APIs that stay fast as your data grows',
      'Reports, notifications and exports your team will use every day',
      'Deployment, monitoring and hand-over documentation',
    ],
    outcome: 'A live, tested web system on your own domain, with the source code, admin access and a short training session for your team.',
    timeline: 'Typically 6 to 12 weeks. A smaller portal can be ready in 3 to 4 weeks.',
  },
  {
    slug: 'ai-and-automation',
    title: 'AI and automation',
    summary: 'Workflow pipelines, trading bots and AI integrations that remove manual work.',
    tags: ['Agents', 'Pipelines', 'Bots'],
    bestFor: 'Businesses that repeat the same manual tasks every day and want them done faster and with fewer errors.',
    includes: [
      'Workflow automation that moves data between the tools you already use',
      'AI assistants and chat agents that answer from your own documents',
      'Trading bots and alert systems with clear, adjustable risk limits',
      'Scheduled jobs, data collection and reporting pipelines',
      'Human review steps and action logs so every run can be traced',
    ],
    outcome: 'Working automations connected to your accounts, with run logs, a simple control panel and a written guide for your team.',
    timeline: 'Typically 2 to 6 weeks for a first automation. Larger AI systems take 6 to 10 weeks.',
  },
  {
    slug: 'telecom-and-api-infrastructure',
    title: 'Telecom and API infrastructure',
    summary: 'Data routing and payment gateway integrations built for reliability.',
    tags: ['Payments', 'Routing', 'Messaging'],
    bestFor: 'Fintechs, service providers and apps that need to move money, messages or data through local providers.',
    includes: [
      'USSD and SMS flows for customers who do not use smartphones or apps',
      'Mobile money and card payment integrations',
      'Airtime, data bundle and bill payment APIs',
      'API gateways with retries, rate limits and clear logging',
      'Webhook handling and delivery status tracking',
    ],
    outcome: 'A tested integration running in production, with API keys, test notes, error alerts and documentation you can hand to your developers.',
    timeline: 'Typically 3 to 8 weeks, depending on provider approvals and testing.',
  },
  {
    slug: 'logistics-technology',
    title: 'Logistics technology',
    summary: 'Supply chain dashboards, inventory automation and sourcing platforms.',
    tags: ['Inventory', 'Sourcing', 'Tracking'],
    bestFor: 'Couriers, distributors, warehouses and sourcing businesses that manage stock, shipments or suppliers.',
    includes: [
      'Shipment tracking from pickup to delivery',
      'Inventory levels and stock alerts across one or more warehouses',
      'Sourcing and supplier order management',
      'Mobile-friendly status updates for drivers and field agents',
      'Cost, delivery time and exception reports',
    ],
    outcome: 'A live operations dashboard and, where needed, a simple mobile web app for drivers or agents, plus training for your dispatch team.',
    timeline: 'Typically 6 to 12 weeks for a full platform. A single tracking module takes 3 to 5 weeks.',
  },
];

export const processSteps = [
  { title: 'Discovery call', text: 'We listen to how your business works today and agree on what the system must do.' },
  { title: 'Scope and plan', text: 'You get a written scope, a clear price and a delivery plan before we write any code.' },
  { title: 'Build and review', text: 'We build in short stages and show you working screens for feedback as we go.' },
  { title: 'Launch and hand-over', text: 'We deploy, test with your team, train the users and hand over the code and documents.' },
];
