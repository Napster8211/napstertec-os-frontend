import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: 'Client Portal | NapsterTec Group' },
  description: 'Private client portal for NapsterTec Group clients.',
  robots: { index: false, follow: false },
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return children;
}
