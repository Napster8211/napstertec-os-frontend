import Image from 'next/image';

async function getPortfolio() {
  try {
    const res = await fetch('http://localhost:5000/api/portfolio', { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.error("Failed to fetch portfolio data:", error);
    return [];
  }
}

export default async function HomePage() {
  const projects = await getPortfolio();

  return (
    <main className="min-h-screen w-full relative">
      {/* 1. Hero Section */}
      <section className="relative min-h-screen flex flex-col justify-center items-center px-6 pt-32 pb-20 text-center overflow-hidden">
        {/* Deep Background Glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-blue-600/15 blur-[150px] rounded-full pointer-events-none" />

        {/* NEW: The NT Cinematic Hero Graphic */}
        <div className="relative w-full max-w-5xl aspect-video mb-12 rounded-2xl overflow-hidden border border-blue-500/20 shadow-[0_0_60px_rgba(59,130,246,0.15)] group z-10">
          <Image
            src="/nt-hero.jpg"
            alt="NapsterTec Group - Engineering the Future"
            fill
            priority
            className="object-cover group-hover:scale-105 transition-transform duration-1000 ease-out"
          />
          {/* Bottom gradient to fade smoothly into the background */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-90 pointer-events-none" />
        </div>

        {/* Main Typography */}
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-6 relative z-10 mt-[-4rem]">
          Architecting Elite <span className="text-blue-500 shadow-blue-500/50">Digital Systems.</span>
        </h1>
        <p className="text-slate-400 text-lg md:text-xl max-w-2xl mb-10 relative z-10">
          NapsterTec Group builds custom high-performance web systems, AI-driven solutions, and infrastructure designed for absolute operational scale.
        </p>
        
        <div className="relative z-10 flex gap-4">
          <a href="#portfolio" className="px-8 py-4 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-500 transition-all shadow-[0_0_20px_rgba(59,130,246,0.4)]">
            Explore Our Portfolio
          </a>
        </div>
      </section>

      {/* 2. Dynamic Portfolio Grid */}
      <section id="portfolio" className="py-24 px-6 max-w-6xl mx-auto">
        <div className="border-l-4 border-blue-500 pl-6 mb-16">
          <h2 className="text-3xl font-bold text-white">Shipped Engineering Projects</h2>
          <p className="text-slate-400 mt-2">Dynamic case studies populated straight from our custom backend API.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.length === 0 ? (
            <p className="text-slate-500">Run your backend server to load our live operations portfolio.</p>
          ) : (
            projects.map((project: any) => (
              <div key={project.id} className="p-8 bg-slate-900/60 border border-slate-800 rounded-xl hover:border-blue-500/40 transition-all group">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-2xl font-bold text-white group-hover:text-blue-400 transition-colors">{project.title}</h3>
                  <span className="text-xs font-mono bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full border border-blue-500/20">{project.metrics}</span>
                </div>
                <p className="text-slate-400 mb-6">{project.summary}</p>
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech: string) => (
                    <span key={tech} className="text-xs text-slate-300 bg-slate-800 px-3 py-1 rounded-md">{tech}</span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}