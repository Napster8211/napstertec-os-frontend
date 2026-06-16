import Image from 'next/image';
import Link from 'next/link';

async function getLiveTeam() {
  try {
    // Attempt to fetch from the live cloud engine
    const res = await fetch('https://napstertec-os-backend.onrender.com/api/public/team', { 
      cache: 'no-store' 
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

  // The exact data from your reference image. 
  // This acts as a bulletproof fallback until the database is fully populated with bios.
  const fallbackTeam = [
    {
      id: '1',
      name: 'SAYIBU ALABANI',
      role: 'Founder & Technical Director',
      bio: 'Specializing in full-stack development, AI-powered systems, automation solutions, cybersecurity-focused platforms, and scalable digital infrastructure. Passionate about building modern technology solutions that help businesses innovate, improve efficiency, and grow through intelligent digital transformation.',
      image: null // Replace with '/sayibu.jpg' once you add it to your public folder
    },
    {
      id: '2',
      name: 'HUSEIN ADAM',
      role: 'Marketing & Brand Communications Manager',
      bio: 'Responsible for building brand visibility, managing digital campaigns, and promoting innovative technology solutions across multiple platforms. Focused on strategic marketing, audience engagement, and positioning NapsterTec Group as a modern technology and digital solutions company.',
      image: null // Replace with '/husein.jpg'
    },
    {
      id: '3',
      name: 'ABDUL-RAFIU ALHASSAN',
      role: 'Business Development & Client Relations Specialist',
      bio: 'Focused on helping businesses modernize their digital presence through innovative technology solutions. Skilled in client communication, relationship management, business outreach, and presenting tailored digital solutions that help organizations grow, improve efficiency, and strengthen their online presence.',
      image: null // Replace with '/rafiu.jpg'
    }
  ];

  const displayTeam = apiTeam || fallbackTeam;

  const values = [
    { title: "Zero Downtime Tolerance", description: "We architect systems that stay online. Reliability isn't a feature; it's the foundation." },
    { title: "Code as a Craft", description: "Clean, maintainable, and highly optimized code that scales flawlessly as your business grows." },
    { title: "Global Standards", description: "Operating from Tamale, Ghana, we deliver world-class infrastructure that competes on a global scale." }
  ];

  return (
    <main className="min-h-screen bg-slate-950 pt-24 pb-24 px-6 relative overflow-hidden">
      {/* Background Glow Elements */}
      <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* 1. The Manifesto / Hero */}
        <div className="mb-24 mt-12 md:mt-20">
          <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-8 tracking-tight">
            Built for <span className="text-blue-500 shadow-blue-500/50">Scale.</span>
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <p className="text-slate-400 text-lg md:text-xl leading-relaxed">
              NapsterTec Group was founded with a singular mission: to bridge the gap between complex business logic and seamless digital experiences. We don't believe in generic templates. We build custom engines tailored to the specific operational needs of our clients.
            </p>
            <p className="text-slate-400 text-lg md:text-xl leading-relaxed">
              From our headquarters in Tamale, we deploy cloud architecture, automated logistics pipelines, and enterprise web solutions for clients worldwide. When you partner with us, you are getting an entire engineering department dedicated to your growth.
            </p>
          </div>
        </div>

        {/* 2. Engineering Philosophy */}
        <div className="mb-24">
          <h2 className="text-3xl font-bold text-white mb-10 border-l-4 border-blue-500 pl-6">Our Engineering Philosophy</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((value, idx) => (
              <div key={idx} className="bg-slate-900/40 border border-slate-800 p-8 rounded-2xl hover:border-blue-500/30 transition-all">
                <h3 className="text-xl font-bold text-white mb-3">{value.title}</h3>
                <p className="text-slate-400">{value.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 3. The Dynamic Leadership Grid (Matching the Image UI) */}
        <div className="mb-24">
          <h2 className="text-3xl font-bold text-white mb-10 border-l-4 border-blue-500 pl-6">Core Leadership</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayTeam.map((member: any, idx: number) => (
              <div 
                key={member.id || idx} 
                className="bg-[#0f172a]/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm hover:border-blue-500/30 transition-all flex flex-col"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="pr-4">
                    <h3 className="text-xl font-black text-white tracking-tight uppercase mb-1">
                      {member.name || member.fullName}
                    </h3>
                    <p className="text-blue-400 text-sm font-semibold">
                      {member.role.replace(/_/g, ' ')}
                    </p>
                  </div>
                  
                  {/* Profile Image Node */}
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-800 border-2 border-slate-700 shrink-0 group">
                    {member.image || member.profileImage ? (
                      <Image 
                        src={member.image || member.profileImage} 
                        alt={member.name || member.fullName} 
                        width={64} 
                        height={64} 
                        className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-blue-500 font-bold text-xl bg-blue-500/10">
                        {(member.name || member.fullName || 'N').charAt(0)}
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-slate-400 text-sm leading-relaxed">
                  {member.bio}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 4. CTA */}
        <div className="text-center bg-gradient-to-b from-slate-900/80 to-slate-950 border border-slate-800 p-12 rounded-3xl">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to upgrade your infrastructure?</h2>
          <p className="text-slate-400 mb-8 max-w-2xl mx-auto">
            Stop letting outdated technology hold your business back. Let the NapsterTec engineering team build a system that scales with you.
          </p>
          <Link href="/contact" className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] inline-block">
            Start the Conversation
          </Link>
        </div>

      </div>
    </main>
  );
}