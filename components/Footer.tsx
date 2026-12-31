import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 border-t border-slate-900 pt-16 pb-8 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center md:items-start gap-8">
        
        {/* Brand Info */}
        <div className="text-center md:text-left">
          <Link href="/" className="text-2xl font-extrabold text-white tracking-tight">
            Napster<span className="text-blue-500">Tec</span> Group
          </Link>
          <p className="text-slate-500 mt-4 max-w-sm">
            Architecting elite digital systems, AI automation, and global tech infrastructure from Tamale, Ghana to the world.
          </p>
        </div>

        {/* Quick Links */}
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-slate-400 font-medium md:justify-start">
          <Link href="/" className="hover:text-blue-400 transition-colors">Home</Link>
          <Link href="/services" className="hover:text-blue-400 transition-colors">Services</Link>
          <Link href="/portfolio" className="hover:text-blue-400 transition-colors">Portfolio</Link>
          <Link href="/about" className="hover:text-blue-400 transition-colors">About</Link>
          <Link href="/contact" className="hover:text-blue-400 transition-colors">Contact</Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-slate-900 text-center text-slate-600 text-sm">
        &copy; {currentYear} NapsterTec Group. All systems operational.
      </div>
    </footer>
  );
}