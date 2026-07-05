"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, Activity, Target, Network, Users, 
  Briefcase, CreditCard, FolderGit2, Rocket, LifeBuoy, 
  ShieldCheck, LogOut 
} from 'lucide-react';
import { User, SystemRole } from '../../types';

interface SidebarProps {
  user: User | null;
}

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('os_token');
    router.push('/admin');
  };

  const isActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);

  // RBAC Navigation Matrix
  const navGroups = [
    {
      title: 'EXECUTIVE',
      roles: ['EXECUTIVE_TECHNICAL_DIRECTOR', 'MARKETING_MANAGER'],
      links: [
        { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Analytics', path: '/admin/analytics', icon: Activity },
        { name: 'Operations Center', path: '/admin/operations', icon: Target },
      ]
    },
    {
      title: 'BUSINESS',
      roles: ['EXECUTIVE_TECHNICAL_DIRECTOR', 'BUSINESS_DEVELOPMENT', 'MARKETING_MANAGER'],
      links: [
        { name: 'CRM & Leads', path: '/admin/crm', icon: Network },
        { name: 'Clients', path: '/admin/clients', icon: Users },
        { name: 'Contracts', path: '/admin/contracts', icon: Briefcase },
        { name: 'Invoices', path: '/admin/invoices', icon: CreditCard },
      ]
    },
    {
      title: 'DELIVERY',
      roles: ['EXECUTIVE_TECHNICAL_DIRECTOR', 'ENGINEER', 'BUSINESS_DEVELOPMENT'],
      links: [
        { name: 'Projects', path: '/admin/projects', icon: FolderGit2 },
        { name: 'Deployments', path: '/admin/deployments', icon: Rocket },
        { name: 'Support Center', path: '/admin/support', icon: LifeBuoy },
      ]
    },
    {
      title: 'SYSTEM',
      // ONLY the Executive Technical Director (You) can see the Team Management section
      roles: ['EXECUTIVE_TECHNICAL_DIRECTOR'], 
      links: [
        { name: 'Squad & Access', path: '/admin/team', icon: ShieldCheck },
      ]
    }
  ];

  // Helper to check if user has permission to see a group
  const canSeeGroup = (allowedRoles: string[]) => {
    if (!user) return false;
    return allowedRoles.includes(user.role);
  };

  if (!user) return null;

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800/60 h-screen fixed left-0 top-0 flex flex-col z-40 overflow-y-auto no-scrollbar">
      
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800/60 shrink-0">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded bg-blue-600/10 border border-blue-500/20 flex items-center justify-center">
            <span className="text-blue-500 font-bold tracking-tighter text-xs">NT</span>
          </div>
          <h2 className="font-bold text-white tracking-tight">NapsterTec OS</h2>
        </div>
        <div className="text-[9px] font-bold text-blue-400 uppercase tracking-widest leading-tight">
          {user.role.replace(/_/g, ' ')}
        </div>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 py-6 px-4 space-y-8">
        {navGroups.map((group, idx) => {
          if (!canSeeGroup(group.roles)) return null;

          return (
            <div key={idx}>
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 px-3">
                {group.title}
              </h3>
              <div className="space-y-1">
                {group.links.map((link, lIdx) => {
                  const active = isActive(link.path);
                  return (
                    <Link key={lIdx} href={link.path}>
                      <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group ${
                        active 
                          ? 'bg-blue-600 text-white font-bold shadow-[0_0_15px_rgba(59,130,246,0.15)]' 
                          : 'text-slate-400 hover:text-white hover:bg-slate-900 font-medium'
                      }`}>
                        <link.icon size={18} className={active ? 'text-white' : 'text-slate-500 group-hover:text-blue-400'} />
                        {link.name}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer / User Profile */}
      <div className="p-4 border-t border-slate-800/60 shrink-0 bg-slate-950">
        <div className="flex items-center gap-3 p-2 bg-slate-900 border border-slate-800 rounded-xl mb-3">
          <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-sm font-bold text-white shrink-0">
            {user.fullName.charAt(0)}
          </div>
          <div className="flex-1 min-w-0 overflow-hidden">
            <p className="text-sm font-bold text-slate-200 truncate">{user.fullName}</p>
            <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-2 text-xs font-bold text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
        >
          <LogOut size={14} /> System Logout
        </button>
      </div>

    </aside>
  );
}