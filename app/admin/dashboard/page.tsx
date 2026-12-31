"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Activity, Target, FolderGit2, LifeBuoy, AlertTriangle, 
  TrendingUp, ArrowRight, DollarSign, CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';
import { User } from '../../../types';
import { authService } from '../../../services/authService';
import { apiClient } from '../../../services/apiClient';

interface DashboardProject {
  id: string;
  title: string;
  description?: string;
  status: string;
  lead?: { companyName?: string };
}

interface DashboardLead {
  id: string;
  companyName: string;
  contactPerson?: string;
  status: string;
  estimatedValue?: number;
  createdAt: string;
}

interface DashboardTicket {
  id: string;
  subject: string;
  status: string;
  priority?: string;
  client?: { fullName?: string };
  project?: { title?: string };
}

const statusStyles: Record<string, string> = {
  NEW_LEAD: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  CONTACTED: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  DISCOVERY_CALL: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  DEMO_SCHEDULED: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  PROPOSAL_SENT: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  NEGOTIATION: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  CLOSED_WON: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  REJECTED: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
};

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<DashboardProject[]>([]);
  const [leads, setLeads] = useState<DashboardLead[]>([]);
  const [tickets, setTickets] = useState<DashboardTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeCommandCenter = async () => {
      try {
        const token = localStorage.getItem('os_token');
        if (!token) {
          authService.terminateSession();
          return;
        }

        const [currentUserResult, projectsResult, leadsResult, ticketsResult] = await Promise.allSettled([
          authService.getCurrentUser(),
          apiClient('/projects'),
          apiClient('/leads'),
          apiClient('/support/tickets')
        ]);

        const describeError = (reason: unknown) =>
          reason instanceof Error ? reason.message : "Please try again.";

        if (currentUserResult.status === 'fulfilled') {
          setUser(currentUserResult.value);
        } else {
          toast.error("Could not load your profile", { description: describeError(currentUserResult.reason) });
        }

        if (projectsResult.status === 'fulfilled') {
          setProjects(projectsResult.value.projects || []);
        } else {
          toast.error("Could not load projects", { description: describeError(projectsResult.reason) });
        }

        if (leadsResult.status === 'fulfilled') {
          setLeads(leadsResult.value.leads || []);
        } else {
          toast.error("Could not load leads", { description: describeError(leadsResult.reason) });
        }

        if (ticketsResult.status === 'fulfilled') {
          setTickets(ticketsResult.value.tickets || []);
        } else {
          toast.error("Could not load support tickets", { description: describeError(ticketsResult.reason) });
        }

        if (!localStorage.getItem('os_token')) {
          authService.terminateSession();
          return;
        }
      } catch (error: any) {
        toast.error("Could not load dashboard data", { description: error.message || "Please try again." });
      } finally {
        setIsLoading(false);
      }
    };

    initializeCommandCenter();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-screen bg-[#020617] items-center justify-center">
        <div className="text-blue-500/60 font-mono text-sm tracking-widest flex flex-col items-center gap-5">
          <div className="w-12 h-12 border-t-2 border-blue-500 border-r-2 border-r-transparent rounded-full animate-spin"></div>
          Waking OS Command Engine...
        </div>
      </div>
    );
  }

  const openLeads = leads.filter(l => l.status !== 'CLOSED_WON' && l.status !== 'REJECTED');
  const openTickets = tickets.filter(t => t.status !== 'RESOLVED');
  const pipelineValue = leads.reduce((sum, l) => sum + (Number(l.estimatedValue) || 0), 0);
  const attentionProjects = projects.filter(p => p.status !== 'DEPLOYED');
  const recentLeads = [...leads]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const kpis = [
    { label: 'Active Pipeline Value', value: `GHS ${pipelineValue.toLocaleString()}`, trend: `${openLeads.length} open leads`, icon: DollarSign, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Active Projects', value: String(attentionProjects.length), trend: `${projects.length} total`, icon: FolderGit2, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Open Leads', value: String(openLeads.length), trend: `${leads.length} in pipeline`, icon: Target, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { label: 'Open Support Tickets', value: String(openTickets.length), trend: `${tickets.length} total`, icon: LifeBuoy, color: 'text-amber-500', bg: 'bg-amber-500/10' }
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      {/* OS Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex flex-wrap items-center gap-3">
              <Activity className="text-blue-500" size={28} />
              Operations Center
            </h1>
            <p className="text-slate-400 mt-2 text-sm">
              {user ? `Welcome back, ${user.fullName}.` : 'Welcome back.'} Live system overview.
            </p>
          </div>
          <div className="flex items-center gap-3 self-start md:self-auto bg-slate-900/50 border border-slate-800 rounded-lg p-2 px-4 shadow-lg">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-bold text-emerald-500 tracking-widest uppercase">Live Telemetry</span>
          </div>
        </div>

        {/* KPI EXECUTIVE SUMMARY */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi, i) => (
            <div key={i} className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 hover:border-slate-700 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl ${kpi.bg}`}>
                  <kpi.icon size={20} className={kpi.color} />
                </div>
                <span className="text-xs font-medium text-slate-500 bg-slate-950 px-2 py-1 rounded-md border border-slate-800">
                  {kpi.trend}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-1 break-words">{kpi.value}</h3>
              <p className="text-sm font-medium text-slate-400">{kpi.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN: CRITICAL OPERATIONS */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Projects At Risk & Deployments */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-slate-800 flex flex-wrap justify-between items-center gap-2 bg-slate-950/50">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <AlertTriangle size={18} className="text-amber-500" />
                  Attention Required
                </h3>
                <Link href="/admin/projects" className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1">
                  View All Projects <ArrowRight size={14} />
                </Link>
              </div>
              <div className="p-6 space-y-4">
                {attentionProjects.length === 0 ? (
                  <div className="flex items-center gap-3 p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl text-sm text-slate-300">
                    <CheckCircle2 size={18} className="text-emerald-500" />
                    All projects are deployed.
                  </div>
                ) : attentionProjects.map((project) => (
                  <div key={project.id} className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                    <div className="flex gap-4 min-w-0">
                      <div className="mt-1"><FolderGit2 size={18} className="text-amber-500" /></div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-slate-200 break-words">{project.title}</h4>
                        <p className="text-xs text-slate-400 mt-1">
                          Stage: {project.status.replace(/_/g, ' ')}
                          {project.lead?.companyName ? ` · ${project.lead.companyName}` : ''}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/admin/projects/${project.id}`}
                      className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-medium text-white hover:bg-slate-800 transition-colors shrink-0 self-start"
                    >
                      Review
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* Business Development Pipeline */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-slate-800 flex flex-wrap justify-between items-center gap-2 bg-slate-950/50">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <TrendingUp size={18} className="text-blue-500" /> Recent Deal Flow
                </h3>
                <Link href="/admin/crm" className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1">
                  Open CRM <ArrowRight size={14} />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm text-slate-400">
                  <thead className="text-xs uppercase bg-slate-950/50 text-slate-500 border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4 font-bold">Client / Prospect</th>
                      <th className="px-6 py-4 font-bold">Stage</th>
                      <th className="px-6 py-4 font-bold">Value</th>
                      <th className="px-6 py-4 font-bold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {recentLeads.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-6 py-8 text-center text-slate-500">No leads yet.</td>
                      </tr>
                    ) : recentLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-800/20 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-200">{lead.companyName}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 border rounded text-[10px] font-bold tracking-wider ${statusStyles[lead.status] || 'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
                            {lead.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-300">GHS {(Number(lead.estimatedValue) || 0).toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <Link href="/admin/crm" className="text-blue-400 hover:text-blue-300">View</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: LIVE SUPPORT QUEUE */}
          <div className="space-y-8">
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <LifeBuoy size={16} className="text-blue-500" /> Open Tickets
                </h3>
                <Link href="/admin/support" className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1">
                  Support <ArrowRight size={14} />
                </Link>
              </div>
              <div className="space-y-3">
                {openTickets.length === 0 ? (
                  <p className="text-sm text-slate-500">No open support tickets.</p>
                ) : openTickets.slice(0, 5).map((ticket) => (
                  <Link key={ticket.id} href="/admin/support" className="block p-3 bg-slate-950 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors">
                    <p className="text-sm font-bold text-slate-200 truncate">{ticket.subject}</p>
                    <p className="text-xs text-slate-500 mt-1 truncate">
                      {ticket.client?.fullName || 'Unknown client'}
                      {ticket.project?.title ? ` · ${ticket.project.title}` : ''}
                    </p>
                    <span className="inline-block mt-2 text-[10px] font-bold uppercase tracking-wider text-amber-400">
                      {ticket.status.replace(/_/g, ' ')}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
