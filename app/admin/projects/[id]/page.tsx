"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  FolderGit2, Activity, Clock, Users, FileText, 
  Rocket, Calendar, CheckCircle2, Link as LinkIcon, 
  Code, LayoutGrid, Eye, ShieldAlert, Plus, MoreVertical
} from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../../../services/apiClient'; // Universal API Interceptor

export default function ProjectCommandCenter() {
  const params = useParams();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('OVERVIEW');
  const [project, setProject] = useState<any>(null);

  useEffect(() => {
    const fetchProjectDetails = async () => {
      try {
        // WIRING UPGRADE: Dynamically fetch the specific project ID
        const data = await apiClient(`/projects/${params.id}`);
        
        if (data && data.project) {
          setProject(data.project);
        } else {
          throw new Error("Project not found in database.");
        }
      } catch (error: any) {
        setProject(null);
        toast.error("Could not load project", { description: error.message || "Project not found." });
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjectDetails();
  }, [params.id]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': case 'DEPLOYED': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'IN_PROGRESS': case 'DEVELOPMENT': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'PENDING': case 'PLANNING': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  if (isLoading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
    </div>
  );

  if (!project) return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-6 lg:p-8 flex items-center justify-center">
      <div className="text-center space-y-3">
        <FolderGit2 size={48} className="mx-auto opacity-20" />
        <p className="text-sm text-slate-400">Project could not be loaded.</p>
        <button onClick={() => router.push('/admin/projects')} className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold text-white hover:bg-slate-800">
          Back to Projects
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[800px] h-[400px] bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-6 relative z-10">
        
        {/* COMMAND HEADER */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 sm:p-6 backdrop-blur-sm">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-14 h-14 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center shrink-0 shadow-inner">
                <FolderGit2 className="text-blue-500" size={28} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-1">
                  <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight break-words">{project.title}</h1>
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(project.status)}`}>
                    {project.status}
                  </span>
                  {project.portalSync && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-400">
                      <Eye size={10} /> Client Sync Active
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-400">
                  <span className="flex items-center gap-1"><Users size={14}/> {project.lead?.companyName || project.client?.name || 'Internal Project'}</span>
                  <span className="flex items-center gap-1 text-amber-400"><Clock size={14}/> Deadline: {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'TBD'}</span>
                  <span className="flex items-center gap-1"><Activity size={14}/> Budget: {project.budget || (Number(project.lead?.estimatedValue) ? `GHS ${Number(project.lead.estimatedValue).toLocaleString()}` : '—')}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3 w-full lg:w-auto">
              <button className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white rounded-lg text-sm transition-colors">
                <Code size={16} /> Repository
              </button>
              <button className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-bold shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-colors">
                <Rocket size={16} /> Open Staging
              </button>
            </div>
          </div>

          {/* Master Progress Bar */}
          <div className="mt-8">
            <div className="flex justify-between items-end mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Overall Delivery Progress</span>
              <span className="text-sm font-bold text-blue-400">{project.progress}%</span>
            </div>
            <div className="w-full bg-slate-950 rounded-full h-2.5 border border-slate-800">
              <div className="bg-blue-500 h-2.5 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-1000" style={{ width: `${project.progress}%` }}></div>
            </div>
          </div>
        </div>

        {/* NAVIGATION MATRIX */}
        <div className="flex overflow-x-auto no-scrollbar gap-1 border-b border-slate-800/60 pb-px">
          {[
            { id: 'OVERVIEW', icon: LayoutGrid, label: 'Overview & Telemetry' },
            { id: 'TASKS', icon: CheckCircle2, label: 'Milestones' },
            { id: 'TEAM', icon: Users, label: 'Squad & Access' },
            { id: 'SYNC', icon: Eye, label: 'Client Portal Sync' },
            { id: 'FILES', icon: FileText, label: 'Documents & Assets' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'border-blue-500 text-blue-400 bg-blue-500/5' 
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* WORKSPACE CONTENT ROUTER */}
        <div className="animate-in fade-in duration-500">
          
          {/* TAB: OVERVIEW */}
          {activeTab === 'OVERVIEW' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column: Immediate Action */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-6">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2"><CheckCircle2 size={18} className="text-emerald-500"/> Current Sprint Milestones</h3>
                    <button className="text-xs text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1"><Plus size={14}/> Add Milestone</button>
                  </div>
                  <div className="space-y-3">
                    {(project.milestones || []).length === 0 && (
                      <p className="text-xs text-slate-500">No milestones recorded yet.</p>
                    )}
                    {(project.milestones || []).map((m: any, i: number) => (
                      <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-950 border border-slate-800/60 rounded-xl hover:border-slate-700 transition-colors">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 ${m.status === 'COMPLETED' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-500' : m.status === 'IN_PROGRESS' ? 'bg-blue-500/20 border-blue-500/50 text-blue-500' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>
                            {m.status === 'COMPLETED' ? <CheckCircle2 size={14}/> : m.status === 'IN_PROGRESS' ? <Activity size={14}/> : <Clock size={14}/>}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-200 break-words">{m.title}</p>
                            <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5"><Calendar size={10}/> Target: {m.date || (m.dueDate ? new Date(m.dueDate).toLocaleDateString() : 'TBD')}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0 self-start sm:self-auto">
                          <span className={`px-2.5 py-1 rounded text-[9px] font-bold uppercase tracking-wider border ${getStatusColor(m.status)}`}>{m.status.replace('_', ' ')}</span>
                          <button className="text-slate-500 hover:text-white"><MoreVertical size={14}/></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Infrastructure & Sync */}
              <div className="space-y-6">
                
                {/* Active Squad */}
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2"><Users size={16} className="text-blue-500"/> Deployed Squad</h3>
                  <div className="flex -space-x-2 mb-4">
                    {(project.team || []).map((t: any, i: number) => (
                      <div key={t.id || i} className="w-10 h-10 rounded-full bg-slate-800 border-2 border-slate-900 flex items-center justify-center text-sm font-bold text-white relative z-10 hover:z-20 transition-all cursor-help" title={`${t.fullName || t.name || 'Member'} - ${String(t.role || '').replace(/_/g, ' ')}`}>
                        {t.initials || String(t.fullName || t.name || '?').charAt(0).toUpperCase()}
                      </div>
                    ))}
                    <button className="w-10 h-10 rounded-full bg-slate-900 border-2 border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-600 transition-all z-0">
                      <Plus size={16}/>
                    </button>
                  </div>
                </div>

                {/* Infrastructure Links */}
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2"><LinkIcon size={16} className="text-purple-500"/> Infrastructure</h3>
                  <div className="space-y-3">
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                      <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Production DB</p>
                      <p className="text-xs text-slate-300 font-mono truncate">postgresql://napstertec:***@aws-frankfurt...</p>
                    </div>
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                      <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Hosting Env</p>
                      <p className="text-xs text-slate-300 font-mono truncate">Vercel (Production) / Render (API)</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB: CLIENT PORTAL SYNC CONTROLS */}
          {activeTab === 'SYNC' && (
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8 animate-in fade-in duration-300 max-w-4xl mx-auto">
              <div className="flex flex-wrap items-center gap-4 border-b border-slate-800 pb-6 mb-6">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 shrink-0">
                  <Eye size={24} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xl font-bold text-white tracking-tight break-words">Client Portal Telemetry</h3>
                  <p className="text-sm text-slate-400">Control exactly what the client sees in their secure workspace.</p>
                </div>
              </div>

              <div className="space-y-6">
                {[
                  { title: 'Live Progress Tracking', desc: 'Client sees the 65% progress bar and status.', active: true },
                  { title: 'Milestone Visibility', desc: 'Client can view target dates and completed sprints.', active: true },
                  { title: 'Staging Environment Link', desc: 'Client can click to view the live staging build.', active: false },
                  { title: 'Internal Squad Chat', desc: 'Client can view internal developer notes (HIGHLY RESTRICTED).', active: false, warning: true },
                ].map((setting, i) => (
                  <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-950 border border-slate-800 rounded-xl">
                    <div className="min-w-0 sm:pr-4">
                      <h4 className={`text-sm font-bold flex items-center gap-2 ${setting.warning ? 'text-rose-400' : 'text-slate-200'}`}>
                        {setting.warning && <ShieldAlert size={14}/>} {setting.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">{setting.desc}</p>
                    </div>
                    <button className={`w-12 h-6 rounded-full transition-colors relative shrink-0 self-start sm:self-auto ${setting.active ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${setting.active ? 'left-7' : 'left-1'}`}></div>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Placeholder for other tabs */}
          {['TASKS', 'TEAM', 'FILES'].includes(activeTab) && (
            <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed border-slate-800 rounded-2xl text-slate-500">
              <FolderGit2 size={48} className="mb-4 opacity-20" />
              <p className="text-sm font-medium">This module is currently being architected.</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}