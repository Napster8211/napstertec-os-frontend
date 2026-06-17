"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Briefcase, LayoutGrid, AlertCircle, Clock, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

export default function ExecutiveDashboard() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  
  // Live Telemetry State
  const [metrics, setMetrics] = useState({
    activeProjects: 0,
    deployedProjects: 0,
    totalLeads: 0,
    wonLeads: 0
  });
  const [urgentProjects, setUrgentProjects] = useState<any[]>([]);
  const [recentLeads, setRecentLeads] = useState<any[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    const initializeCommandCenter = async () => {
      const token = localStorage.getItem('os_token');
      if (!token) {
        router.push('/admin');
        return;
      }

      try {
        // 1. Verify Clearance
        const authRes = await fetch('https://napstertec-os-backend.onrender.com/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!authRes.ok) throw new Error("Clearance Revoked");
        const authData = await authRes.json();
        setUserData(authData.user);
        setIsAuthorized(true);

        // 2. Fetch Live Telemetry (Projects & Leads)
        const [projectsRes, leadsRes] = await Promise.all([
          fetch('https://napstertec-os-backend.onrender.com/api/projects', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('https://napstertec-os-backend.onrender.com/api/leads', { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        if (projectsRes.ok && leadsRes.ok) {
          const pData = await projectsRes.json();
          const lData = await leadsRes.json();

          // Calculate Metrics
          const projects = pData.projects || [];
          const leads = lData.leads || [];
          
          setMetrics({
            activeProjects: projects.filter((p: any) => p.status !== 'DEPLOYED').length,
            deployedProjects: projects.filter((p: any) => p.status === 'DEPLOYED').length,
            totalLeads: leads.length,
            wonLeads: leads.filter((l: any) => l.status === 'CLOSED_WON').length
          });

          // Sort for urgent priorities (closest deadlines)
          const upcoming = projects
            .filter((p: any) => p.deadline && p.status !== 'DEPLOYED')
            .sort((a: any, b: any) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
            .slice(0, 3);
          setUrgentProjects(upcoming);

          // Get most recent leads
          setRecentLeads(leads.slice(0, 3));
        }

      } catch (error) {
        localStorage.removeItem('os_token');
        router.push('/admin');
      } finally {
        setIsLoadingData(false);
      }
    };

    initializeCommandCenter();
  }, [router]);

  if (!isAuthorized) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="text-blue-500/50 font-mono text-sm tracking-widest flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          VERIFYING CREDENTIALS...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative">
      
      {/* Header Matrix */}
      <div className="pb-6 border-b border-slate-800/60 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Executive Overview</h1>
          <p className="text-slate-400 mt-1 text-sm flex items-center gap-2">
            Welcome back, <span className="text-blue-400 font-medium">{userData?.fullName}</span>. 
            <span className="font-mono text-xs bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-slate-300">
              {userData?.role?.replace(/_/g, ' ')}
            </span>
          </p>
        </div>
      </div>

      {/* KPI Telemetry Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: 'Active Builds', value: isLoadingData ? '--' : metrics.activeProjects, desc: 'Projects in development', icon: <LayoutGrid size={16} className="text-blue-400" /> },
          { title: 'Total Deployments', value: isLoadingData ? '--' : metrics.deployedProjects, desc: 'Successfully shipped', icon: <ArrowUpRight size={16} className="text-emerald-400" /> },
          { title: 'CRM Pipeline', value: isLoadingData ? '--' : metrics.totalLeads, desc: 'Total prospects acquired', icon: <Briefcase size={16} className="text-purple-400" /> },
          { title: 'Win Rate', value: isLoadingData ? '--' : `${metrics.totalLeads > 0 ? Math.round((metrics.wonLeads / metrics.totalLeads) * 100) : 0}%`, desc: 'Leads closed/won', icon: <AlertCircle size={16} className="text-amber-400" /> }
        ].map((kpi, i) => (
          <div key={i} className="p-6 bg-slate-900/40 border border-slate-800/80 rounded-xl backdrop-blur-sm hover:border-blue-500/20 transition-all group flex flex-col justify-between">
            <div className="flex justify-between items-start mb-2">
              <p className="text-sm font-medium text-slate-500 group-hover:text-slate-400 transition-colors">{kpi.title}</p>
              <div className="p-2 bg-slate-950 rounded-lg border border-slate-800">{kpi.icon}</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white tracking-tight">{kpi.value}</div>
              <p className="text-xs font-mono text-slate-500 mt-1">{kpi.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Action Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Urgent Deadlines Module */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Clock size={18} className="text-blue-500" /> Priority Deadlines
            </h3>
            <Link href="/admin/projects" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">View Matrix</Link>
          </div>
          
          <div className="space-y-4">
            {isLoadingData ? (
              <div className="animate-pulse flex space-x-4"><div className="flex-1 space-y-4 py-1"><div className="h-4 bg-slate-800 rounded w-3/4"></div></div></div>
            ) : urgentProjects.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">No upcoming deadlines detected.</p>
            ) : (
              urgentProjects.map((project) => (
                <div key={project.id} className="flex justify-between items-center p-3 bg-slate-950 border border-slate-800/50 rounded-lg">
                  <div>
                    <p className="text-sm font-bold text-slate-200">{project.title}</p>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">{project.status}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-amber-400">
                      {new Date(project.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Leads Module */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Briefcase size={18} className="text-blue-500" /> Pipeline Activity
            </h3>
            <Link href="/admin/crm" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">View CRM</Link>
          </div>
          
          <div className="space-y-4">
            {isLoadingData ? (
              <div className="animate-pulse flex space-x-4"><div className="flex-1 space-y-4 py-1"><div className="h-4 bg-slate-800 rounded w-3/4"></div></div></div>
            ) : recentLeads.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">Pipeline empty. Awaiting new targets.</p>
            ) : (
              recentLeads.map((lead) => (
                <div key={lead.id} className="flex justify-between items-center p-3 bg-slate-950 border border-slate-800/50 rounded-lg">
                  <div>
                    <p className="text-sm font-bold text-slate-200">{lead.companyName}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{lead.contactPerson}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono font-bold px-2 py-1 rounded border bg-slate-900 border-slate-700 text-slate-400 uppercase">
                      {lead.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}