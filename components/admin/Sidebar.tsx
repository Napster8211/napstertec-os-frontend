"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, Activity, Users, Briefcase, 
  FileText, CreditCard, FolderGit2, LifeBuoy, 
  ShieldAlert, Settings, Network, ShieldCheck,
  MessageSquare, CalendarClock, LogOut
} from 'lucide-react';
import { User } from '../../types';
import { getRoleLabel, isAdminPathAllowed } from '../../lib/roles';
import { authService } from '../../services/authService';

interface SidebarProps {
  user: User | null;
  onNavigate?: () => void;
}

export default function AdminSidebar({ user, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  if (!user) return null;

  const canAccessPath = (path: string) => isAdminPathAllowed(user.role, path);

  const menuSections = [
    {
      title: "EXECUTIVE",
      items: [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
        { name: 'Analytics', icon: Activity, path: '/admin/analytics' },
      ]
    },
    {
      title: "BUSINESS",
      items: [
        { name: 'CRM & Leads', icon: Network, path: '/admin/crm' },
        { name: 'Clients', icon: Users, path: '/admin/clients' },
        { name: 'Contracts', icon: Briefcase, path: '/admin/contracts' },
        { name: 'Invoices', icon: CreditCard, path: '/admin/invoices' },
      ]
    },
    {
      title: "DELIVERY",
      items: [
        { name: 'Projects', icon: FolderGit2, path: '/admin/projects' },
        { name: 'Portfolio', icon: Briefcase, path: '/admin/portfolio' },
        { name: 'Support Center', icon: LifeBuoy, path: '/admin/support' },
        { name: 'Client Messages', icon: MessageSquare, path: '/admin/messages' },
        { name: 'Meeting Requests', icon: CalendarClock, path: '/admin/meetings' },
      ]
    },
    {
      title: "SYSTEM",
      items: [
        { name: 'Squad & Access', icon: ShieldCheck, path: '/admin/team' },
        { name: 'Audit Logs', icon: FileText, path: '/admin/audit' },
        { name: 'Security', icon: ShieldAlert, path: '/admin/security' },
        { name: 'Settings', icon: Settings, path: '/admin/settings' },
      ]
    }
  ];

  return (
    <aside className="w-64 max-w-[85vw] bg-[#020617] border-r border-slate-800 flex flex-col h-full md:h-screen md:sticky md:top-0">
      
      {/* Brand Header */}
      <div className="h-20 flex items-center px-6 border-b border-slate-800">
        <div className="w-8 h-8 rounded bg-blue-600/10 border border-blue-500/30 flex items-center justify-center mr-3">
          <span className="text-blue-500 font-bold tracking-tighter text-sm">NT</span>
        </div>
        <div>
          <h2 className="text-white font-bold tracking-tight text-sm">NapsterTec OS</h2>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest">{getRoleLabel(user.role)}</p>
        </div>
      </div>

      {/* Navigation Matrix */}
      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 overscroll-contain">
        {menuSections.map((section, idx) => {
          const visibleItems = section.items.filter(item => canAccessPath(item.path));
          // Hide entire section if user lacks clearance
          if (visibleItems.length === 0) return null;

          return (
            <div key={idx}>
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 px-2">
                {section.title}
              </h3>
              <div className="space-y-1">
                {visibleItems.map((item, i) => {
                  
                  const isActive = pathname.startsWith(item.path);
                  
                  return (
                    <Link key={i} href={item.path} onClick={onNavigate}>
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
      <div className="p-4 border-t border-slate-800 space-y-2">
        <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-xl border border-slate-800/50">
          <div className="w-8 h-8 shrink-0 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-white border border-slate-700">
            {user.fullName.charAt(0)}
          </div>
          <div className="min-w-0 flex-1 overflow-hidden">
            <p className="text-sm font-bold text-slate-200 truncate">{user.fullName}</p>
            <p className="text-[10px] text-blue-400 truncate uppercase">{getRoleLabel(user.role)}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => authService.terminateSession()}
          className="flex w-full items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 bg-slate-900/50 border border-slate-800 hover:bg-slate-800/70 hover:text-white transition-colors"
        >
          <LogOut size={16} className="shrink-0 text-slate-400" />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}
