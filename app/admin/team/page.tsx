"use client";

import { Users, Plus, ShieldCheck, Mail, Activity, MoreVertical } from 'lucide-react';

// Using a simplified local interface for the team member array
interface TeamMember {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
}

export default function TeamDirectory() {
  const team: TeamMember[] = [
    { id: 'usr-1', fullName: 'Sayibu (Napster)', email: 'napster@napstertec.com', role: 'EXECUTIVE_TECHNICAL_DIRECTOR', isActive: true },
    { id: 'usr-2', fullName: 'Husein', email: 'husein@napstertec.com', role: 'ENGINEER', isActive: true },
    { id: 'usr-3', fullName: 'Sarah Osei', email: 'sarah@napstertec.com', role: 'BUSINESS_DEVELOPMENT', isActive: true },
    { id: 'usr-4', fullName: 'Kwame', email: 'kwame@napstertec.com', role: 'MARKETING_MANAGER', isActive: false }
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-6 lg:p-8 relative">
      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/60 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              <Users className="text-blue-500" size={28} /> Squad & RBAC Control
            </h1>
            <p className="text-slate-400 mt-2 text-sm">Manage internal personnel and Role-Based Access Controls.</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-bold shadow-[0_0_15px_rgba(59,130,246,0.3)]">
            <Plus size={18} /> Provision User
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {team.map((member) => (
            <div key={member.id} className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden group hover:border-slate-700 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center font-bold text-lg text-white">
                  {member.fullName.charAt(0)}
                </div>
                <button className="text-slate-600 hover:text-white"><MoreVertical size={16}/></button>
              </div>
              
              <h3 className="text-lg font-bold text-white mb-1">{member.fullName}</h3>
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-4">
                <Mail size={12}/> {member.email}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-800/50">
                <span className="px-2 py-1 bg-slate-950 border border-slate-800 rounded text-[9px] font-bold uppercase tracking-widest text-blue-400 truncate max-w-[150px]">
                  {member.role.replace(/_/g, ' ')}
                </span>
                
                {member.isActive ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-500">
                    <ShieldCheck size={14}/> Active
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-bold text-slate-500">
                    <Activity size={14}/> Revoked
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}