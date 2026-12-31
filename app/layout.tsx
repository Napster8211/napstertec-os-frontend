import type { Metadata } from 'next';
import './globals.css';
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { SITE_URL } from '@/lib/seo';

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png', sizes: '256x256' },
    ],
    apple: '/apple-icon.png',
  },
  title: 'Software Company in Tamale, Ghana | NapsterTec Group',
  description: 'NapsterTec Group is a software company in Tamale, Ghana. We build web systems, AI automation, telecom APIs and logistics software for clients worldwide.',
  openGraph: {
    siteName: 'NapsterTec Group',
    locale: 'en_GH',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className="bg-slate-950 text-slate-100 antialiased overflow-x-hidden w-full relative">
        {/* The Root Layout is now a clean shell with a global containment field. 
            The (marketing) layout and admin layout will handle their own UI without bleeding. */}
        {children}
      </body>
    </html>
  );
}
