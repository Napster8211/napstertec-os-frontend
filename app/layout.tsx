import type { Metadata } from 'next';
import './globals.css';
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: 'NapsterTec Group | Enterprise Tech Solutions',
  description: 'High-performance web systems, AI automation, and premium tech infrastructure.',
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