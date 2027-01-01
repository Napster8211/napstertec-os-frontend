import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { organizationJsonLd, serializeJsonLd } from '@/lib/seo';

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = serializeJsonLd(organizationJsonLd());
  return (
    <div className="flex flex-col min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <Navbar />
      {/* We add top padding (pt-20) here so content doesn't hide under the fixed Navbar */}
      <main className="flex-grow pt-20">
        {children}
      </main>
      <Footer />
    </div>
  );
}
