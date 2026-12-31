"use client";

import { useEffect, useState } from 'react';
import { Activity, TrendingUp, Users, FolderGit2, BarChart3, PieChart } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../../services/apiClient';

interface AnalyticsLead {
  id: string;
  companyName: string;
  status: string;
  estimatedValue?: number;
}

interface AnalyticsProject {
  id: string;
  title: string;
  status: string;
}

interface AnalyticsTicket {
  id: string;
  status: string;
}

const PROJECT_STAGES = ['PLANNING', 'DEVELOPMENT', 'TESTING', 'DEPLOYED', 'MAINTENANCE'];
const LEAD_STAGES = ['NEW_LEAD', 'CONTACTED', 'DISCOVERY_CALL', 'DEMO_SCHEDULED', 'PROPOSAL_SENT', 'NEGOTIATION', 'CLOSED_WON', 'REJECTED'];

function BarRow({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const width = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span className="font-bold text-slate-300">{label.replace(/_/g, ' ')}</span>
        <span className="font-medium text-slate-400">{value}</span>
      </div>
      <div className="w-full bg-slate-950 rounded-full h-2 border border-slate-800">
        <div className={`h-2 rounded-full ${color}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

export default function AnalyticsCenter() {
  const [leads, setLeads] = useState<AnalyticsLead[]>([]);
  const [projects, setProjects] = useState<AnalyticsProject[]>([]);
  const [tickets, setTickets] = useState<AnalyticsTicket[]>([]);
  const [clientsCount, setClientsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const [leadsResult, projectsResult, ticketsResult, clientsResult] = await Promise.allSettled([
          apiClient('/leads'),
          apiClient('/projects'),
          apiClient('/support/tickets'),
          apiClient('/clients')
        ]);

        const describeError = (reason: unknown) =>
          reason instanceof Error ? reason.message : "Please try again.";

        if (leadsResult.status === 'fulfilled') {
          setLeads(leadsResult.value.leads || []);
        } else {
          toast.error("Could not load leads", { description: describeError(leadsResult.reason) });
        }

        if (projectsResult.status === 'fulfilled') {
          setProjects(projectsResult.value.projects || []);
        } else {
          toast.error("Could not load projects", { description: describeError(projectsResult.reason) });
        }

        if (ticketsResult.status === 'fulfilled') {
          setTickets(ticketsResult.value.tickets || []);
        } else {
          toast.error("Could not load support tickets", { description: describeError(ticketsResult.reason) });
        }

        if (clientsResult.status === 'fulfilled') {
          setClientsCount((clientsResult.value.clients || []).length);
        } else {
          toast.error("Could not load clients", { description: describeError(clientsResult.reason) });
        }
      } catch (error: any) {
        toast.error("Could not load analytics", { description: error.message || "Please try again." });
      } finally {
        setIsLoading(false);
      }
    };
    loadAnalytics();
  }, []);

  if (isLoading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
    </div>
  );

  const openLeads = leads.filter(l => l.status !== 'CLOSED_WON' && l.status !== 'REJECTED');
  const closedWon = leads.filter(l => l.status === 'CLOSED_WON');
  const rejected = leads.filter(l => l.status === 'REJECTED');
  const pipelineValue = openLeads.reduce((sum, l) => sum + (Number(l.estimatedValue) || 0), 0);
  const wonValue = closedWon.reduce((sum, l) => sum + (Number(l.estimatedValue) || 0), 0);
  const decided = closedWon.length + rejected.length;
  const winRate = decided > 0 ? Math.round((closedWon.length / decided) * 100) : 0;
  const openTickets = tickets.filter(t => t.status !== 'RESOLVED').length;

  const projectCounts = PROJECT_STAGES.map(stage => ({
    label: stage,
    value: projects.filter(p => p.status === stage).length
  }));
  const maxProjectCount = Math.max(1, ...projectCounts.map(c => c.value));

  const leadCounts = LEAD_STAGES.map(stage => ({
    label: stage,
    value: leads.filter(l => l.status === stage).length
  }));
  const maxLeadCount = Math.max(1, ...leadCounts.map(c => c.value));

  const topDeals = [...leads]
    .filter(l => (Number(l.estimatedValue) || 0) > 0)
    .sort((a, b) => (Number(b.estimatedValue) || 0) - (Number(a.estimatedValue) || 0))
    .slice(0, 5);
  const maxDealValue = Math.max(1, ...topDeals.map(l => Number(l.estimatedValue) || 0));

  const metrics = [
    { title: 'Open Pipeline Value', value: `GHS ${pipelineValue.toLocaleString()}`, icon: TrendingUp, color: 'text-emerald-500' },
    { title: 'Closed Won Value', value: `GHS ${wonValue.toLocaleString()}`, icon: TrendingUp, color: 'text-blue-500' },
    { title: 'Lead Win Rate', value: `${winRate}%`, icon: Users, color: 'text-purple-500' },
    { title: 'Active Clients', value: String(clientsCount), icon: Users, color: 'text-cyan-500' },
    { title: 'Active Projects', value: String(projects.length), icon: FolderGit2, color: 'text-amber-500' }
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      <div className="absolute top-0 right-1/4 w-[800px] h-[500px] bg-purple-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/60 pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex flex-wrap items-center gap-3">
              <Activity className="text-purple-500" size={28} />
              Analytics & Reporting
            </h1>
            <p className="text-slate-400 mt-2 text-sm">Live pipeline, delivery and support metrics.</p>
          </div>
        </div>

        {/* Top Level Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {metrics.map((metric, i) => (
            <div key={i} className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 sm:p-6">
              <div className="flex justify-between items-start gap-3 mb-4">
                <p className="text-sm font-bold text-slate-400">{metric.title}</p>
                <metric.icon size={20} className={metric.color} />
              </div>
              <p className="text-2xl font-bold text-white break-words">{metric.value}</p>
            </div>
          ))}
        </div>

        {/* Data Visualization */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
              <BarChart3 size={16} className="text-purple-500" /> Projects by Stage
            </h3>
            <div className="space-y-4">
              {projectCounts.map(item => (
                <BarRow key={item.label} label={item.label} value={item.value} max={maxProjectCount} color="bg-purple-500" />
              ))}
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
              <PieChart size={16} className="text-blue-500" /> Leads by Stage
            </h3>
            <div className="space-y-4">
              {leadCounts.map(item => (
                <BarRow key={item.label} label={item.label} value={item.value} max={maxLeadCount} color="bg-blue-500" />
              ))}
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 sm:p-6 lg:col-span-2">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
              <TrendingUp size={16} className="text-emerald-500" /> Top Deals by Value
            </h3>
            {topDeals.length === 0 ? (
              <p className="text-sm text-slate-500">No lead values recorded yet.</p>
            ) : (
              <div className="space-y-4">
                {topDeals.map(lead => (
                  <div key={lead.id}>
                    <div className="flex justify-between gap-3 text-xs mb-1.5">
                      <span className="font-bold text-slate-300 break-words min-w-0">{lead.companyName}</span>
                      <span className="font-medium text-slate-400 shrink-0">GHS {(Number(lead.estimatedValue) || 0).toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2 border border-slate-800">
                      <div
                        className="h-2 rounded-full bg-emerald-500"
                        style={{ width: `${Math.round(((Number(lead.estimatedValue) || 0) / maxDealValue) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-slate-500 mt-6">
              {openTickets} open support {openTickets === 1 ? 'ticket' : 'tickets'} · {tickets.length} total
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
