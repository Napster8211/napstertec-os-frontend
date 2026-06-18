import { CheckCircle2, Activity, Clock, GitBranch, Users } from 'lucide-react';
import { Project } from '../../types';

interface DashboardTabProps {
  project: Project | null;
}

export default function DashboardTab({ project }: DashboardTabProps) {
  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'COMPLETED': case 'PAID': case 'ONLINE': case 'APPROVED': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'IN_PROGRESS': case 'PENDING': case 'BUSY': case 'DRAFT': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'OVERDUE': case 'AWAY': case 'CANCELLED': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
      <div className="lg:col-span-2 space-y-6">
        
        {/* Progress Matrix */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">{project?.title || 'System Initialization'}</h2>
              <p className="text-sm text-slate-400 mt-1">Project Deployment Pipeline</p>
            </div>
            <span className="text-4xl font-bold text-blue-500 tracking-tighter">{project?.progress || 0}%</span>
          </div>
          <div className="w-full bg-slate-950 rounded-full h-4 mb-8 border border-slate-800 overflow-hidden shadow-inner">
            <div className="h-full bg-blue-500 rounded-full transition-all duration-1000 shadow-[0_0_20px_rgba(59,130,246,0.6)] relative" style={{ width: `${project?.progress || 0}%` }}></div>
          </div>
          <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/50">
            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{project?.description || 'Awaiting technical specification.'}</p>
          </div>
        </div>

        {/* Milestone Engine */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><GitBranch size={18} className="text-emerald-500"/> Milestone Tracking</h3>
          {project?.milestones?.length === 0 ? (
            <div className="text-center p-8 border border-dashed border-slate-800 rounded-xl text-slate-500 text-sm">Milestones will be populated once the project planning phase concludes.</div>
          ) : (
            <div className="space-y-0 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-slate-800">
              {project?.milestones?.map((m: any, idx: number) => (
                <div key={idx} className="relative flex items-start gap-6 pb-6 last:pb-0">
                  <div className={`w-10 h-10 rounded-full border-4 border-[#020617] flex items-center justify-center shrink-0 z-10 ${m.status === 'COMPLETED' ? 'bg-emerald-500 text-white' : m.status === 'IN_PROGRESS' ? 'bg-amber-500 text-white animate-pulse' : 'bg-slate-800 text-slate-500'}`}>
                    {m.status === 'COMPLETED' ? <CheckCircle2 size={16} /> : m.status === 'IN_PROGRESS' ? <Activity size={16} /> : <Clock size={16} />}
                  </div>
                  <div className="pt-2 flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className={`text-sm font-bold ${m.status === 'COMPLETED' ? 'text-slate-200' : 'text-slate-400'}`}>{m.title}</h4>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider ${getStatusColor(m.status)}`}>{m.status.replace('_', ' ')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Squad & Telemetry */}
      <div className="space-y-6">
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Users size={18} className="text-blue-500"/> Assigned Squad</h3>
          {project?.team?.length === 0 ? (
            <p className="text-sm text-slate-500 italic text-center py-4">Squad assembly pending.</p>
          ) : (
            <div className="space-y-4">
              {project?.team?.map((member: any, i: number) => (
                <div key={i} className="flex items-center gap-4 p-3 bg-slate-950/50 border border-slate-800/50 rounded-xl">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-sm font-bold text-white">{member.fullName.charAt(0)}</div>
                    <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 border-2 border-[#020617] rounded-full ${getStatusColor(member.status || 'ONLINE').split(' ')[0].replace('text', 'bg')}`}></div>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-200">{member.fullName}</p>
                    <p className="text-[10px] text-blue-400 uppercase font-medium">{member.role.replace(/_/g, ' ')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
            <Activity size={16} className="text-blue-500" /> System Activity Logs
          </h3>
          <div className="space-y-5 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px before:h-full before:w-0.5 before:bg-slate-800">
            {project?.activities?.length === 0 ? (
                <p className="text-xs text-slate-500 italic pl-6">No recent activity.</p>
            ) : (
                project?.activities?.map((act: any, i: number) => (
                <div key={i} className="relative flex items-start gap-4">
                    <div className="w-4 h-4 rounded-full border-2 border-[#020617] bg-blue-500 flex items-center justify-center shrink-0 z-10 mt-0.5"></div>
                    <div>
                    <p className="text-xs font-medium text-slate-300">{act.title}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{act.timestamp}</p>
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