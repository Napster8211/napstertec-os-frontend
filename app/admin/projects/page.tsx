"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link'; // <-- ADDED: Next.js Link for routing
// FIXED: Swapped the 'Github' brand icon for the universally supported 'GitBranch' icon
import { LayoutGrid, Plus, MoreVertical, Calendar, Link as LinkIcon, GitBranch, Users, Building2, X } from 'lucide-react';
import { toast } from 'sonner';

export default function ProjectMatrix() {
  const [projects, setProjects] = useState<any[]>([]);
  const [availableLeads, setAvailableLeads] = useState<any[]>([]);
  const [availableTeam, setAvailableTeam] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newProject, setNewProject] = useState({ 
    title: '', 
    description: '', 
    leadId: '', 
    deadline: '', 
    teamIds: [] as string[] 
  });

  const fetchMatrixData = async () => {
    const token = localStorage.getItem('os_token');
    if (!token) return;

    try {
      const [projectsRes, leadsRes, teamRes] = await Promise.all([
        fetch('https://napstertec-os-backend.onrender.com/api/projects', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('https://napstertec-os-backend.onrender.com/api/leads', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('https://napstertec-os-backend.onrender.com/api/team', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      if (projectsRes.ok) {
        const pData = await projectsRes.json();
        setProjects(pData.projects);
      }
      if (leadsRes.ok) {
        const lData = await leadsRes.json();
        setAvailableLeads(lData.leads.filter((l: any) => l.status === 'CLOSED_WON' || l.status === 'NEGOTIATION'));
      }
      if (teamRes.ok) {
        const tData = await teamRes.json();
        setAvailableTeam(tData.team.filter((t: any) => t.isActive));
      }
    } catch (error) {
      toast.error("Network Error", { description: "Failed to sync matrix data." });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMatrixData();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('os_token');

    try {
      const res = await fetch('https://napstertec-os-backend.onrender.com/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newProject)
      });
      if (res.ok) {
        toast.success("Project Initialized", { description: `${newProject.title} is now active.` });
        setIsModalOpen(false);
        setNewProject({ title: '', description: '', leadId: '', deadline: '', teamIds: [] });
        fetchMatrixData();
      } else {
        const errorData = await res.json();
        toast.error("Initialization Failed", { description: errorData.error || "Could not deploy project." });
      }
    } catch (error) {
      toast.error("System Error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    const token = localStorage.getItem('os_token');
    
    setProjects(projects.map(p => p.id === id ? { ...p, status: newStatus } : p));

    try {
      const res = await fetch(`https://napstertec-os-backend.onrender.com/api/projects/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (!res.ok) {
        toast.error("Sync Failed", { description: "Reverting project status." });
        fetchMatrixData();
      } else {
        toast.success("Deployment Status Updated");
      }
    } catch (error) {
      fetchMatrixData();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PLANNING': return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
      case 'DEVELOPMENT': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'TESTING': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'DEPLOYED': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'MAINTENANCE': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  if (isLoading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative p-4 sm:p-6 lg:p-8">
      
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 pb-6 border-b border-slate-800/60">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex flex-wrap items-center gap-3">
            <LayoutGrid className="text-blue-500" size={32} />
            Execution Matrix
          </h1>
          <p className="text-slate-400 mt-2 text-sm max-w-2xl">
            Monitor active development builds, assign engineering squads, and track deployment deadlines.
          </p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)] w-full sm:w-auto"
        >
          <Plus size={16} />
          Initialize Project
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {projects.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500 bg-slate-900/40 border border-slate-800/80 rounded-xl">
            No active projects in the matrix. Initialize a new build to begin.
          </div>
        ) : projects.map((project) => (
          <div key={project.id} className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6 backdrop-blur-sm flex flex-col relative group hover:border-blue-500/30 transition-all">
            
            <div className="flex justify-between items-start mb-4">
              <div>
                {/* UPGRADED: Clickable Title Routes to Command Center */}
                <Link href={`/admin/projects/${project.id}`}>
                  <h3 className="text-lg font-bold text-white tracking-tight hover:text-blue-400 transition-colors cursor-pointer break-words">
                    {project.title}
                  </h3>
                </Link>
                {project.lead && (
                  <span className="flex items-center gap-1.5 text-xs text-blue-400 mt-1 font-medium break-words">
                    <Building2 size={12} className="shrink-0" /> {project.lead.companyName}
                  </span>
                )}
              </div>
              <button className="p-1.5 text-slate-500 hover:text-white transition-colors rounded-lg hover:bg-slate-800 absolute right-4 top-4 opacity-0 group-hover:opacity-100">
                <MoreVertical size={16} />
              </button>
            </div>

            <p className="text-slate-400 text-xs leading-relaxed mb-6 line-clamp-2 flex-grow">
              {project.description}
            </p>

            <div className="space-y-4">
              <div className="flex items-center justify-between border-t border-slate-800/50 pt-4">
                <select 
                  value={project.status}
                  onChange={(e) => handleStatusChange(project.id, e.target.value)}
                  className={`text-[10px] font-mono font-bold px-2 py-1 rounded-md border appearance-none cursor-pointer outline-none transition-colors ${getStatusColor(project.status)}`}
                >
                  <option value="PLANNING" className="bg-slate-900 text-slate-300">PLANNING</option>
                  <option value="DEVELOPMENT" className="bg-slate-900 text-slate-300">DEVELOPMENT</option>
                  <option value="TESTING" className="bg-slate-900 text-slate-300">TESTING</option>
                  <option value="DEPLOYED" className="bg-slate-900 text-slate-300">DEPLOYED</option>
                  <option value="MAINTENANCE" className="bg-slate-900 text-slate-300">MAINTENANCE</option>
                </select>
                
                {project.deadline && (
                  <span className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar size={12} className="text-amber-500" />
                    {new Date(project.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-800/50 pt-4">
                <div className="flex items-center gap-1">
                  <Users size={14} className="text-slate-500 mr-1" />
                  {project.team && project.team.length > 0 ? (
                    <div className="flex -space-x-2">
                      {project.team.map((member: any) => (
                        <div key={member.id} className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-white z-10" title={member.fullName}>
                          {member.fullName.charAt(0)}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-600 italic">Unassigned</span>
                  )}
                </div>

                <div className="flex gap-2">
                  <button className={`p-1.5 rounded-md transition-colors ${project.repoUrl ? 'bg-slate-800 text-white hover:bg-slate-700' : 'text-slate-700 cursor-not-allowed'}`} title="Repository">
                    <GitBranch size={14} />
                  </button>
                  <button className={`p-1.5 rounded-md transition-colors ${project.deploymentUrl ? 'bg-blue-500/10 text-blue-400 hover:bg-blue-500/20' : 'text-slate-700 cursor-not-allowed'}`} title="Live Deployment">
                    <LinkIcon size={14} />
                  </button>
                </div>
              </div>
            </div>

          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#020617] border border-slate-800 p-6 rounded-xl w-full max-w-lg shadow-2xl animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-white tracking-tight">Initialize New Build</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Project Codename / Title</label>
                <input required type="text" value={newProject.title} onChange={e => setNewProject({...newProject, title: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500" />
              </div>
              
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Link to Client Lead (Optional)</label>
                  <select value={newProject.leadId} onChange={e => setNewProject({...newProject, leadId: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500">
                    <option value="">-- Internal Project --</option>
                    {availableLeads.map(lead => (
                      <option key={lead.id} value={lead.id}>{lead.companyName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Target Deadline</label>
                  <input type="date" value={newProject.deadline} onChange={e => setNewProject({...newProject, deadline: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 [color-scheme:dark]" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Assign Engineering Squad</label>
                <div className="bg-slate-900 border border-slate-800 rounded-md p-3 space-y-2 max-h-32 overflow-y-auto">
                  {availableTeam.map(member => (
                    <label key={member.id} className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer hover:text-white">
                      <input 
                        type="checkbox" 
                        className="rounded border-slate-700 bg-slate-800 text-blue-500 focus:ring-blue-500 focus:ring-offset-slate-900"
                        checked={newProject.teamIds.includes(member.id)}
                        onChange={(e) => {
                          if (e.target.checked) setNewProject({...newProject, teamIds: [...newProject.teamIds, member.id]});
                          else setNewProject({...newProject, teamIds: newProject.teamIds.filter(id => id !== member.id)});
                        }}
                      />
                      <span className="font-medium break-words">{member.fullName}</span>
                      <span className="text-xs text-slate-500 ml-auto text-right break-words">{member.role.replace(/_/g, ' ')}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Technical Specification / Description</label>
                <textarea required rows={3} value={newProject.description} onChange={e => setNewProject({...newProject, description: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 resize-none" />
              </div>
              
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm rounded-md">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-md flex justify-center items-center">
                  {isSubmitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Deploy Architecture"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}