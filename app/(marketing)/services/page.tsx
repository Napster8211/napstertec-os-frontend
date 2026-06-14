import Link from 'next/link';

export default function ServicesPage() {
  const services = [
    {
      id: "01",
      title: "Enterprise Web Systems",
      description: "Custom, scalable full-stack applications engineered for high-volume business logic, real-time data processing, and seamless user experiences.",
      icon: (
        <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
      )
    },
    {
      id: "02",
      title: "AI & Automation Hubs",
      description: "Intelligent trading bots, automated workflow pipelines, and OpenAI integrations that eliminate manual overhead and accelerate decision-making.",
      icon: (
        <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
      )
    },
    {
      id: "03",
      title: "Telecom & API Infrastructure",
      description: "High-availability data routing, payment gateway integrations, and cross-border tech infrastructure built for absolute reliability and speed.",
      icon: (
        <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.94 21.5L8.25 15m5.5 6.5l.69-6.5M12 3v3m0 0a3 3 0 100 6 3 3 0 000-6zm-4.5 4.5A8.962 8.962 0 004.5 12c0 4.97 4.03 9 9 9s9-4.03 9-9a8.962 8.962 0 00-3-4.5" /></svg>
      )
    },
    {
      id: "04",
      title: "Global Logistics Tech",
      description: "Digital supply chain dashboards, inventory automation, and sourcing platforms that connect hardware ecosystems across international borders.",
      icon: (
        <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
      )
    }
  ];

  return (
    <main className="min-h-screen bg-slate-950 pt-32 pb-24 px-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header Section */}
        <div className="mb-20">
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6">
            The <span className="text-blue-500 shadow-blue-500/50">Ecosystem.</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl max-w-3xl">
            We don't just write code. We architect solutions across the entire digital spectrum—from enterprise web platforms to global logistics infrastructure. Here is how NapsterTec powers growth.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-24">
          {services.map((service) => (
            <div key={service.id} className="bg-slate-900/60 border border-slate-800 p-10 rounded-2xl hover:border-blue-500/40 transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 text-8xl font-bold text-slate-800/30 group-hover:text-blue-900/10 transition-colors pointer-events-none">
                {service.id}
              </div>
              
              <div className="mb-6 p-4 bg-slate-950 inline-block rounded-xl border border-slate-800 group-hover:border-blue-500/50 transition-colors">
                {service.icon}
              </div>
              
              <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-blue-400 transition-colors">
                {service.title}
              </h3>
              
              <p className="text-slate-400 leading-relaxed max-w-md relative z-10">
                {service.description}
              </p>
            </div>
          ))}
        </div>

        {/* Call to Action Bar */}
        <div className="bg-blue-600 rounded-2xl p-10 flex flex-col md:flex-row items-center justify-between shadow-[0_0_40px_rgba(59,130,246,0.2)]">
          <div className="mb-6 md:mb-0 md:mr-8 text-center md:text-left">
            <h2 className="text-3xl font-bold text-white mb-2">Ready to architect your solution?</h2>
            <p className="text-blue-100">Let's discuss your technical requirements and build a deployment roadmap.</p>
          </div>
          <Link href="/contact" className="px-8 py-4 bg-slate-950 text-white font-bold rounded-lg hover:bg-slate-900 transition-all whitespace-nowrap border border-slate-800">
            Initialize Project &rarr;
          </Link>
        </div>

      </div>
    </main>
  );
}