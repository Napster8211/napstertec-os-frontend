"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  TerminalSquare, 
  BarChart3, 
  ShieldCheck, 
  Settings, 
  LogOut,
  ShieldAlert // <-- Added import
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === '/admin') return null;

  const handleLogout = () => {
    // Destroy the local token to lock the OS
    localStorage.removeItem('os_token');
    router.push('/admin');
  };

  const navGroups = [
    {
      label: "Overview",
      items: [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
        { name: 'Analytics', icon: BarChart3, path: '/admin/analytics' },
      ]
    },
    {
      label: "Operations",
      items: [
        { name: 'CRM & Leads', icon: Users, path: '/admin/crm' },
        { name: 'Projects', icon: Briefcase, path: '/admin/projects' },
        { name: 'Deployments', icon: TerminalSquare, path: '/admin/deployments' },
        { name: 'Support', icon: ShieldAlert, path: '/admin/support' }, // <-- Added Support Matrix
      ]
    },
    {
      label: "System",
      items: [
        { name: 'Team & Access', icon: ShieldCheck, path: '/admin/team' },
        { name: 'Settings', icon: Settings, path: '/admin/settings' },
      ]
    }
  ];

  return (
    <aside className="fixed top-0 left-0 h-screen w-64 bg-slate-950 border-r border-slate-900/50 flex flex-col z-50">
      {/* Brand Header */}
      <div className="h-20 flex items-center px-6 border-b border-slate-900/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-blue-600/10 border border-blue-500/20 flex items-center justify-center">
            <span className="text-blue-500 font-bold tracking-tighter">NT</span>
          </div>
          <span className="text-white font-bold tracking-tight">OS Command</span>
        </div>
      </div>

      {/* Navigation Matrix */}
      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 no-scrollbar">
        {navGroups.map((group, idx) => (
          <div key={idx}>
            <p className="px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = pathname.startsWith(item.path);
                const Icon = item.icon;
                return (
                  <Link 
                    key={item.name} 
                    href={item.path}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive 
                        ? 'bg-blue-600/10 text-blue-400 border border-blue-500/10 shadow-[inset_0_0_20px_rgba(59,130,246,0.05)]' 
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-blue-500' : 'text-slate-500'}`} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* User Footer & Logout */}
      <div className="p-4 border-t border-slate-900/50">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Terminate Session
        </button>
      </div>
    </aside>
  );
}