"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, Activity, Target, Users, Briefcase, 
  FileText, CreditCard, FolderGit2, Rocket, LifeBuoy, 
  ShieldAlert, Settings, Network, ShieldCheck
} from 'lucide-react';
import { User } from '../../types';
import { authService } from '../../services/authService';

interface SidebarProps {
  user: User | null;
}

export default function AdminSidebar({ user }: SidebarProps) {
  const pathname = usePathname();

  if (!user) return null;

  // RBAC Permission Engine
  const canAccess = (allowedRoles: string[]) => {
    return authService.hasPermission(user.role, allowedRoles as any);
  };

  const menuSections = [
    {
      title: "EXECUTIVE",
      roles: ['EXECUTIVE_TECHNICAL_DIRECTOR', 'MARKETING_MANAGER'],
      items: [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard', roles: ['EXECUTIVE_TECHNICAL_DIRECTOR', 'BUSINESS_DEVELOPMENT', 'MARKETING_MANAGER'] },
        { name: 'Analytics', icon: Activity, path: '/admin/analytics', roles: ['EXECUTIVE_TECHNICAL_DIRECTOR', 'MARKETING_MANAGER'] },
        { name: 'Operations Center', icon: Target, path: '/admin/operations', roles: ['EXECUTIVE_TECHNICAL_DIRECTOR'] },
      ]
    },
    {
      title: "BUSINESS",
      roles: ['EXECUTIVE_TECHNICAL_DIRECTOR', 'BUSINESS_DEVELOPMENT'],
      items: [
        { name: 'CRM & Leads', icon: Network, path: '/admin/crm', roles: ['EXECUTIVE_TECHNICAL_DIRECTOR', 'BUSINESS_DEVELOPMENT'] },
        { name: 'Clients', icon: Users, path: '/admin/clients', roles: ['EXECUTIVE_TECHNICAL_DIRECTOR', 'BUSINESS_DEVELOPMENT'] },
        { name: 'Contracts', icon: Briefcase, path: '/admin/contracts', roles: ['EXECUTIVE_TECHNICAL_DIRECTOR', 'BUSINESS_DEVELOPMENT'] },
        { name: 'Invoices', icon: CreditCard, path: '/admin/invoices', roles: ['EXECUTIVE_TECHNICAL_DIRECTOR', 'BUSINESS_DEVELOPMENT'] },
      ]
    },
    {
      title: "DELIVERY",
      roles: ['EXECUTIVE_TECHNICAL_DIRECTOR', 'BUSINESS_DEVELOPMENT'],
      items: [
        { name: 'Projects', icon: FolderGit2, path: '/admin/projects', roles: ['EXECUTIVE_TECHNICAL_DIRECTOR'] },
        { name: 'Portfolio', icon: Briefcase, path: '/admin/portfolio', roles: ['EXECUTIVE_TECHNICAL_DIRECTOR'] },
        { name: 'Deployments', icon: Rocket, path: '/admin/deployments', roles: ['EXECUTIVE_TECHNICAL_DIRECTOR'] },
        { name: 'Support Center', icon: LifeBuoy, path: '/admin/support', roles: ['EXECUTIVE_TECHNICAL_DIRECTOR', 'BUSINESS_DEVELOPMENT'] },
      ]
    },
    {
      title: "SYSTEM",
      roles: ['EXECUTIVE_TECHNICAL_DIRECTOR'],
      items: [
        { name: 'Squad & Access', icon: ShieldCheck, path: '/admin/team', roles: ['EXECUTIVE_TECHNICAL_DIRECTOR'] },
        { name: 'Audit Logs', icon: FileText, path: '/admin/audit', roles: ['EXECUTIVE_TECHNICAL_DIRECTOR'] },
        { name: 'Security', icon: ShieldAlert, path: '/admin/security', roles: ['EXECUTIVE_TECHNICAL_DIRECTOR'] },
        { name: 'Settings', icon: Settings, path: '/admin/settings', roles: ['EXECUTIVE_TECHNICAL_DIRECTOR'] },
      ]
    }
  ];

  return (
    <aside className="w-64 bg-[#020617] border-r border-slate-800 flex flex-col h-screen sticky top-0">
      
      {/* Brand Header */}
      <div className="h-20 flex items-center px-6 border-b border-slate-800">
        <div className="w-8 h-8 rounded bg-blue-600/10 border border-blue-500/30 flex items-center justify-center mr-3">
          <span className="text-blue-500 font-bold tracking-tighter text-sm">NT</span>
        </div>
        <div>
          <h2 className="text-white font-bold tracking-tight text-sm">NapsterTec OS</h2>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest">{user.role.replace(/_/g, ' ')}</p>
        </div>
      </div>

      {/* Navigation Matrix */}
      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 no-scrollbar">
        {menuSections.map((section, idx) => {
          // Hide entire section if user lacks clearance
          if (!canAccess(section.roles)) return null;

          return (
            <div key={idx}>
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 px-2">
                {section.title}
              </h3>
              <div className="space-y-1">
                {section.items.map((item, i) => {
                  // Hide specific item if user lacks clearance
                  if (!canAccess(item.roles)) return null;
                  
                  const isActive = pathname.startsWith(item.path);
                  
                  return (
                    <Link key={i} href={item.path}>
                      <span className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive 
                          ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' 
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                      }`}>
                        <item.icon size={18} className={isActive ? 'text-blue-500' : 'text-slate-500'} />
                        {item.name}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* User Footer */}
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-xl border border-slate-800/50">
          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-white border border-slate-700">
            {user.fullName.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-slate-200 truncate">{user.fullName}</p>
            <p className="text-[10px] text-blue-400 truncate uppercase">{user.role.replace(/_/g, ' ')}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}