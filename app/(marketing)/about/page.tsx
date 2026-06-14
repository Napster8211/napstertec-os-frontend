import Image from 'next/image';
import Link from 'next/link';

async function getLiveTeam() {
  try {
    const res = await fetch('http://localhost:5000/api/team', { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.error("Failed to fetch live team data:", error);
    return [];
  }
}

export default async function AboutPage() {
  // The frontend now pulls 100% of its data dynamically from the backend engine.
  const completeTeam = await getLiveTeam();

  const values = [
    { title: "Zero Downtime Tolerance", description: "We architect systems that stay online. Reliability isn't a feature; it's the foundation." },
    { title: "Code as a Craft", description: "Clean, maintainable, and highly optimized code that scales flawlessly as your business grows." },
    { title: "Global Standards", description: "Operating from Kumasi, Ghana, we deliver world-class infrastructure that competes on a global scale." }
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
              From our headquarters in Kumasi, we deploy cloud architecture, automated logistics pipelines, and enterprise web solutions for clients worldwide. When you partner with us, you are getting an entire engineering department dedicated to your growth.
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

        {/* 3. The Dynamic Leadership Grid */}
        <div className="mb-24">
          <h2 className="text-3xl font-bold text-white mb-10 border-l-4 border-blue-500 pl-6">Core Leadership</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {completeTeam.map((member: any, idx: number) => (
              <div key={idx} className="flex flex-col sm:flex-row items-start gap-6 bg-slate-900/60 border border-slate-800 p-8 rounded-2xl">
                <div className="relative w-24 h-24 rounded-2xl bg-slate-800 border border-slate-700 flex-shrink-0 shadow-inner overflow-hidden group">
                  {member.image ? (
                    <Image 
                      src={member.image} 
                      alt={member.name} 
                      fill 
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-blue-500 font-bold text-2xl">
                      {member.name.charAt(0)}
                    </div>
                  )}
                </div>
                
                <div>
                  <h3 className="text-2xl font-bold text-white mb-1">{member.name}</h3>
                  <p className="text-blue-400 font-medium mb-4 text-sm">{member.role}</p>
                  <p className="text-slate-400 leading-relaxed">
                    {member.bio}
                  </p>
                </div>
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