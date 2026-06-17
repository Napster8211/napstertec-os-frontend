"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
// FIXED: Added ShieldAlert for the new Support Matrix icon
import { LayoutDashboard, Briefcase, LayoutGrid, ShieldCheck, ShieldAlert, LogOut } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('os_token');
    router.push('/admin');
  };

  const navLinks = [
    { name: 'Executive Overview', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'CRM Pipeline', href: '/admin/crm', icon: Briefcase },
    { name: 'Execution Matrix', href: '/admin/projects', icon: LayoutGrid },
    { name: 'Team Matrix', href: '/admin/team', icon: ShieldCheck },
    // THE NEW DOOR: Routed the Support Matrix to the Sidebar
    { name: 'Support Matrix', href: '/admin/support', icon: ShieldAlert },
  ];

  return (
    <aside className="w-64 bg-[#020617] border-r border-slate-800/60 flex flex-col fixed inset-y-0 left-0 z-40">
      <div className="h-20 flex items-center px-6 border-b border-slate-800/60">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-blue-600/10 border border-blue-500/20 flex items-center justify-center">
            <span className="text-blue-500 font-bold tracking-tighter text-xs">NT</span>
          </div>
          <span className="text-white font-bold tracking-tight">OS Command</span>
        </div>
      </div>

      <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
        {navLinks.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive 
                  ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' 
                  : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200'
              }`}
            >
              <Icon size={18} className={isActive ? "text-blue-500" : "text-slate-500"} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800/60">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-all"
        >
          <LogOut size={18} />
          Terminate Session
        </button>
      </div>
    </aside>
  );
}