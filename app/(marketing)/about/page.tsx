import type { Metadata } from 'next';
import TeamBadge from '@/components/site/TeamBadge';
import { getPublicTitle } from '@/lib/roles';
import Link from 'next/link';
import { FOUNDER_TITLE, pageJsonLd, pageMetadata, serializeJsonLd } from '@/lib/seo';

const pageSeo = {
  title: 'Software Team in Tamale, Ghana | NapsterTec Group',
  description: 'NapsterTec Group is a software team in Tamale, Ghana. Meet the team that builds web systems, AI automation and infrastructure for clients worldwide.',
  path: '/about',
};

export const metadata: Metadata = pageMetadata(pageSeo);

async function getLiveTeam() {
  try {
    const res = await fetch('https://napstertec-os-backend.onrender.com/api/public/team', { 
      next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) 
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.team && data.team.length > 0 ? data.team : null;
  } catch (error) {
    console.error("Failed to fetch live team data:", error);
    return null;
  }
}

export default async function AboutPage() {
  const apiTeam = await getLiveTeam();
  const jsonLd = serializeJsonLd(pageJsonLd(pageSeo));

  const fallbackTeam = [
    {
      id: '1',
      name: 'SAYIBU ALABANI',
      role: FOUNDER_TITLE,
      bio: 'Specializing in full-stack development, AI-powered systems, automation solutions, cybersecurity-focused platforms, and scalable digital infrastructure. Passionate about building modern technology solutions that help businesses innovate, improve efficiency, and grow through intelligent digital transformation.',
      image: '/team/napster.jpg'
    },
    {
      id: '2',
      name: 'ALHASSAN ABDUL-RAFIU',
      role: 'Business Development & Client Relations Specialist',
      bio: 'Focused on helping businesses modernize their digital presence through innovative technology solutions. Skilled in client communication, relationship management, business outreach, and presenting tailored digital solutions that help organizations grow, improve efficiency, and strengthen their online presence.',
      image: '/team/team.jpg'
    }
  ];

  // The Smart Toggle: Uses live database data if it exists, otherwise uses the fallback
  const displayTeam = apiTeam && apiTeam.length > 0 ? apiTeam : fallbackTeam;

  const values = [
    { title: "Zero Downtime Tolerance", description: "We architect systems that stay online. Reliability isn't a feature; it's the foundation." },
    { title: "Code as a Craft", description: "Clean, maintainable, and highly optimized code that scales flawlessly as your business grows." },
    { title: "Global Standards", description: "Operating from Tamale, Ghana, we deliver world-class infrastructure that competes on a global scale." }
  ];

  return (
    <div className="min-h-screen bg-slate-950 px-4 pt-16 pb-16 sm:px-6 sm:pt-24 sm:pb-24 relative overflow-hidden">
      <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
        
        <div className="mb-24 mt-12 md:mt-20">
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold text-white mb-8 tracking-tight">
            Built for <span className="text-blue-500 shadow-blue-500/50">Scale.</span>
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <p className="text-slate-400 text-lg md:text-xl leading-relaxed">
              NapsterTec Group is a software team in Tamale, Ghana, founded by Sayibu Alabani with a singular mission: to bridge the gap between complex business logic and seamless digital experiences. We don't believe in generic templates. We build custom engines tailored to the specific operational needs of our clients. See our <Link href="/services" className="text-blue-400 underline">services</Link> to learn what we build.
            </p>
            <p className="text-slate-400 text-lg md:text-xl leading-relaxed">
              From our headquarters in Tamale, we deploy cloud architecture, automated logistics pipelines, and enterprise web solutions for clients worldwide. When you partner with us, you are getting an entire engineering department dedicated to your growth.
            </p>
          </div>
        </div>

        <div className="mb-24">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-10 border-l-4 border-blue-500 pl-4 sm:pl-6 break-words">Our Engineering Philosophy</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((value, idx) => (
              <div key={idx} className="bg-slate-900/40 border border-slate-800 p-8 rounded-2xl hover:border-blue-500/30 transition-all">
                <h3 className="text-xl font-bold text-white mb-3">{value.title}</h3>
                <p className="text-slate-400">{value.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-24">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-10 border-l-4 border-blue-500 pl-4 sm:pl-6 break-words">Core Leadership</h2>
          <div className="grid grid-cols-1 gap-x-6 gap-y-14 overflow-x-clip sm:grid-cols-2 lg:grid-cols-3">
            {displayTeam.map((member: any) => {
              const name = member.name || member.fullName;
              const isFounder = member.role === 'FOUNDER_CEO' || /sayibu\s+alabani/i.test(name || '');
              return (
                <div key={member.id} id={isFounder ? 'sayibu-alabani' : undefined}>
                  <TeamBadge name={name} role={getPublicTitle(member)} bio={member.bio} image={member.photoUrl || member.profileImage || member.image} />
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-center bg-gradient-to-b from-slate-900/80 to-slate-950 border border-slate-800 p-6 sm:p-12 rounded-3xl">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">Ready to upgrade your infrastructure?</h2>
          <p className="text-slate-400 mb-8 max-w-2xl mx-auto">
            Stop letting outdated technology hold your business back. Let the NapsterTec engineering team build a system that scales with you.
          </p>
          <Link href="/contact" className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] inline-block">
            Start the Conversation
          </Link>
        </div>

      </div>
    </div>
  );
}
