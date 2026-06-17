"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { 
  ArrowLeft, LayoutGrid, Activity, Clock, CreditCard, 
  GitBranch, Users, CheckCircle2, Plus, Save
} from 'lucide-react';
import Link from 'next/link';

export default function ProjectCommandCenter() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('OVERVIEW');

  // Control States
  const [progress, setProgress] = useState(0);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const fetchProjectDetails = async () => {
      const token = localStorage.getItem('os_token');
      if (!token) return router.push('/admin');

      try {
        // Fetch all projects and find the specific one
        // (In a future update, we will add a direct GET /api/projects/:id route)
        const res = await fetch('https://napstertec-os-backend.onrender.com/api/projects', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (res.ok) {
          const data = await res.json();
          const foundProject = data.projects.find((p: any) => p.id === projectId);
          if (foundProject) {
            setProject(foundProject);
            setProgress(foundProject.progress || 0);
          } else {
            toast.error("Project Not Found");
            router.push('/admin/projects');
          }
        }
      } catch (error) {
        toast.error("Telemetry Error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjectDetails();
  }, [projectId, router]);

  const handleUpdateProgress = async () => {
    setIsUpdating(true);
    const token = localStorage.getItem('os_token');

    try {
      const res = await fetch(`https://napstertec-os-backend.onrender.com/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ progress })
      });

      if (res.ok) {
        toast.success("Progress Updated", { description: "Client portal telemetry synchronized." });
        setProject({ ...project, progress });
      } else {
        toast.error("Update Failed");
      }
    } catch (error) {
      toast.error("System Error");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
    </div>
  );

  if (!project) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative">
      
      {/* Header & Navigation */}
      <div className="pb-6 border-b border-slate-800/60">
        <Link href="/admin/projects" className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-blue-400 transition-colors uppercase tracking-wider mb-4 w-fit">
          <ArrowLeft size={14} /> Back to Matrix
        </Link>
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              <LayoutGrid className="text-blue-500" size={32} />
              {project.title}
            </h1>
            <p className="text-slate-400 mt-2 text-sm flex items-center gap-2">
              Client: <span className="text-blue-400 font-medium">{project.lead?.companyName || 'Internal'}</span>
              <span className="text-slate-600">|</span>
              Status: <span className="text-emerald-400 font-mono text-xs">{project.status}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Deep Controls */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Master Progress Controller */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Activity size={18} className="text-blue-500" /> Deployment Pipeline
              </h3>
              <span className="text-2xl font-bold text-blue-400">{progress}%</span>
            </div>
            
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={progress}
              onChange={(e) => setProgress(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500 mb-6"
            />
            
            <div className="flex justify-end">
              <button 
                onClick={handleUpdateProgress}
                disabled={isUpdating || progress === project.progress}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUpdating ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save size={16} /> Sync to Client Portal</>}
              </button>
            </div>
          </div>

          {/* Module Tabs */}
          <div className="flex border-b border-slate-800/60 mb-6">
            {['OVERVIEW', 'TIMELINE', 'FINANCIALS'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 text-sm font-bold tracking-wide transition-colors border-b-2 ${
                  activeTab === tab 
                    ? 'border-blue-500 text-blue-400' 
                    : 'border-transparent text-slate-500 hover:text-slate-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab Content Shells */}
          {activeTab === 'OVERVIEW' && (
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6">
              <h3 className="text-sm font-bold text-slate-300 border-b border-slate-800/50 pb-2 mb-4">Technical Specification</h3>
              <p className="text-slate-400 text-sm leading-relaxed whitespace-pre-wrap">{project.description}</p>
            </div>
          )}

          {activeTab === 'TIMELINE' && (
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6 text-center">
              <GitBranch className="text-slate-600 mx-auto mb-4" size={32} />
              <h3 className="text-lg font-bold text-white mb-2">Activity Engine Offline</h3>
              <p className="text-slate-500 text-sm mb-6 max-w-md mx-auto">The backend routes for logging chronological timeline events have not been injected yet.</p>
              <button className="px-4 py-2 bg-slate-800 text-slate-400 rounded-lg text-sm font-medium cursor-not-allowed">Initialize Timeline Matrix (Locked)</button>
            </div>
          )}

          {activeTab === 'FINANCIALS' && (
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6 text-center">
              <CreditCard className="text-slate-600 mx-auto mb-4" size={32} />
              <h3 className="text-lg font-bold text-white mb-2">Billing Engine Offline</h3>
              <p className="text-slate-500 text-sm mb-6 max-w-md mx-auto">The backend routes for generating and dispatching invoices to the Client Portal have not been injected yet.</p>
              <button className="px-4 py-2 bg-slate-800 text-slate-400 rounded-lg text-sm font-medium cursor-not-allowed">Generate Invoice (Locked)</button>
            </div>
          )}

        </div>

        {/* Right Column: Quick Stats */}
        <div className="space-y-6">
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6">
            <h3 className="text-sm font-bold text-slate-300 border-b border-slate-800/50 pb-3 mb-4 flex items-center gap-2">
              <Clock size={16} className="text-amber-500" /> Deadline
            </h3>
            {project.deadline ? (
              <div className="text-xl font-bold text-white tracking-tight">
                {new Date(project.deadline).toLocaleDateString()}
              </div>
            ) : (
              <p className="text-slate-500 text-sm italic">No deadline set.</p>
            )}
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6">
            <h3 className="text-sm font-bold text-slate-300 border-b border-slate-800/50 pb-3 mb-4 flex items-center gap-2">
              <Users size={16} className="text-emerald-500" /> Assigned Squad
            </h3>
            {project.team && project.team.length > 0 ? (
              <div className="space-y-3">
                {project.team.map((member: any) => (
                  <div key={member.id} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-white">
                      {member.fullName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-200">{member.fullName}</p>
                      <p className="text-[10px] text-slate-500 uppercase">{member.role.replace(/_/g, ' ')}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-sm italic">Unassigned</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}