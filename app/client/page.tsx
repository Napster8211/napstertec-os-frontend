"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ShieldCheck, Activity, Clock, Link as LinkIcon, GitBranch, Users, CheckCircle2, LayoutGrid } from 'lucide-react';

export default function ClientPortal() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [project, setProject] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchClientTelemetry = async () => {
      const token = localStorage.getItem('os_token');
      if (!token) {
        router.push('/admin');
        return;
      }

      try {
        // 1. Verify clearance level
        const authRes = await fetch('https://napstertec-os-backend.onrender.com/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!authRes.ok) throw new Error("Clearance Revoked");
        const authData = await authRes.json();
        
        if (authData.user.role !== 'CLIENT') {
          toast.error("Restricted Access", { description: "You do not have client clearance." });
          router.push('/admin/dashboard');
          return;
        }

        setUserData(authData.user);
        setIsAuthorized(true);

        // 2. Fetch specific project telemetry
        const projectRes = await fetch('https://napstertec-os-backend.onrender.com/api/client/project', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (projectRes.ok) {
          const projectData = await projectRes.json();
          setProject(projectData.project);
        }

      } catch (error) {
        localStorage.removeItem('os_token');
        router.push('/admin');
      } finally {
        setIsLoading(false);
      }
    };

    fetchClientTelemetry();
  }, [router]);

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'PLANNING': return { text: 'Architecture Planning', color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20' };
      case 'DEVELOPMENT': return { text: 'In Active Development', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' };
      case 'TESTING': return { text: 'Quality Assurance & Testing', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' };
      case 'DEPLOYED': return { text: 'Live & Deployed', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' };
      case 'MAINTENANCE': return { text: 'Ongoing Maintenance', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' };
      default: return { text: 'Status Unknown', color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20' };
    }
  };

  if (!isAuthorized || isLoading) {
    return (
      <div className="flex h-screen bg-slate-950 items-center justify-center">
        <div className="text-blue-500/50 font-mono text-sm tracking-widest flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          ESTABLISHING SECURE CONNECTION...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-6 md:p-12 selection:bg-blue-500/30">
      <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-700 mt-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-800/60">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <ShieldCheck className="text-emerald-500" size={28} />
              <h1 className="text-3xl font-bold text-white tracking-tight">Client Telemetry Portal</h1>
            </div>
            <p className="text-slate-400 text-sm">
              Securely tracking deployment pipeline for <span className="text-emerald-400 font-medium">{project?.lead?.companyName || userData.fullName}</span>.
            </p>
          </div>
          <button onClick={() => { localStorage.removeItem('os_token'); router.push('/admin'); }} className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-sm font-medium transition-colors text-slate-300">
            Terminate Session
          </button>
        </div>

        {/* Dynamic Project Rendering */}
        {!project ? (
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
            <LayoutGrid className="text-slate-600 mb-4" size={48} />
            <h2 className="text-xl font-bold text-white mb-2">Awaiting Project Initialization</h2>
            <p className="text-slate-500 max-w-md">
              Your software infrastructure is currently being provisioned by the NapsterTec engineering team. Real-time telemetry will appear here once development begins.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Main Project Details (Left Column, spans 2) */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6 backdrop-blur-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
                
                <h2 className="text-2xl font-bold text-white tracking-tight mb-2 relative z-10">{project.title}</h2>
                
                <div className="flex items-center gap-2 mb-6 relative z-10">
                  <Activity size={14} className={getStatusDisplay(project.status).color} />
                  <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-md border uppercase ${getStatusDisplay(project.status).bg} ${getStatusDisplay(project.status).color} ${getStatusDisplay(project.status).border}`}>
                    {getStatusDisplay(project.status).text}
                  </span>
                </div>

                <div className="space-y-4 relative z-10">
                  <h3 className="text-sm font-bold text-slate-300 border-b border-slate-800/50 pb-2">Technical Specification</h3>
                  <p className="text-slate-400 text-sm leading-relaxed whitespace-pre-wrap">
                    {project.description}
                  </p>
                </div>
              </div>

              {/* Deployment Links */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-500 mb-1 flex items-center gap-1.5"><GitBranch size={14}/> Repository Access</p>
                    {project.repoUrl ? (
                      <a href={project.repoUrl} target="_blank" rel="noreferrer" className="text-sm text-blue-400 hover:text-blue-300 transition-colors font-medium">View Source Code &rarr;</a>
                    ) : (
                      <span className="text-sm text-slate-600 italic">Pending Initialization</span>
                    )}
                  </div>
                </div>
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-500 mb-1 flex items-center gap-1.5"><LinkIcon size={14}/> Live Deployment</p>
                    {project.deploymentUrl ? (
                      <a href={project.deploymentUrl} target="_blank" rel="noreferrer" className="text-sm text-emerald-400 hover:text-emerald-300 transition-colors font-medium">Access Production Build &rarr;</a>
                    ) : (
                      <span className="text-sm text-slate-600 italic">Pending Deployment</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar (Right Column) */}
            <div className="space-y-6">
              
              {/* Deadline & Timeline */}
              <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6">
                <h3 className="text-sm font-bold text-slate-300 border-b border-slate-800/50 pb-3 mb-4 flex items-center gap-2">
                  <Clock size={16} className="text-amber-500" /> Target Delivery
                </h3>
                {project.deadline ? (
                  <div className="text-2xl font-bold text-white tracking-tight">
                    {new Date(project.deadline).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                ) : (
                  <p className="text-slate-500 text-sm">Timeline currently under review by engineering team.</p>
                )}
              </div>

              {/* Assigned Team */}
              <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6">
                <h3 className="text-sm font-bold text-slate-300 border-b border-slate-800/50 pb-3 mb-4 flex items-center gap-2">
                  <Users size={16} className="text-blue-500" /> Dedicated Engineering Squad
                </h3>
                
                {project.team && project.team.length > 0 ? (
                  <div className="space-y-4">
                    {project.team.map((member: any, i: number) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-white">
                          {member.fullName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-200">{member.fullName}</p>
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider">{member.role.replace(/_/g, ' ')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500 text-sm italic">Engineers are currently being allocated to this build.</p>
                )}
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}