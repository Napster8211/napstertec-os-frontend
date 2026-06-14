import type { Metadata } from 'next';
import './globals.css';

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
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased">
        {/* The Root Layout is now a clean shell. 
            The (marketing) layout and admin layout will handle their own UI. */}
        {children}
      </body>
    </html>
  );
}