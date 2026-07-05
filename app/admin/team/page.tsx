"use client";

import { useState, useEffect } from 'react';
import { Users, Plus, ShieldCheck, Mail, Activity, MoreVertical, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../../services/apiClient'; // Universal API Interceptor

// Enterprise Team Interface
interface TeamMember {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
}

export default function TeamDirectory() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadTeam = async () => {
    try {
      // WIRING UPGRADE: Fetch live personnel directory from the database
      const data = await apiClient('/team');
      
      if (data.team?.length > 0) {
        setTeam(data.team);
      } else {
        throw new Error("No team members found in database.");
      }
    } catch (error: any) {
      // Safe Fallback for UI if DB is empty or connection fails
      setTeam([
        { id: 'usr-1', fullName: 'Sayibu (Napster)', email: 'napster@napstertec.com', role: 'EXECUTIVE_TECHNICAL_DIRECTOR', isActive: true },
        { id: 'usr-2', fullName: 'Husein', email: 'husein@napstertec.com', role: 'ENGINEER', isActive: true },
        { id: 'usr-3', fullName: 'Sarah Osei', email: 'sarah@napstertec.com', role: 'BUSINESS_DEVELOPMENT', isActive: true },
        { id: 'usr-4', fullName: 'Kwame', email: 'kwame@napstertec.com', role: 'MARKETING_MANAGER', isActive: false }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
  }, []);

  const toggleUserAccess = async (userId: string, currentStatus: boolean, role: string) => {
    if (role === 'EXECUTIVE_TECHNICAL_DIRECTOR') {
      toast.error("Security Override", { description: "Cannot revoke Executive Director clearance." });
      return;
    }

    // Optimistic UI Update
    setTeam(team.map(member => member.id === userId ? { ...member, isActive: !currentStatus } : member));

    try {
      // WIRING UPGRADE: Send access revocation/grant to the backend
      await apiClient(`/team/${userId}/access`, {
        method: 'PATCH',
        data: { isActive: !currentStatus }
      });
      
      if (!currentStatus) {
        toast.success("Access Granted", { description: "User system clearance restored." });
      } else {
        toast.error("Access Revoked", { description: "User locked out of NapsterTec OS." });
      }
    } catch (error: any) {
      toast.error("Sync Failed", { description: "Reverting security status." });
      loadTeam(); // Revert on failure
    }
  };

  if (isLoading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-6 lg:p-8 relative">
      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/60 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              <Users className="text-blue-500" size={28} /> Squad & RBAC Control
            </h1>
            <p className="text-slate-400 mt-2 text-sm">Manage internal personnel and Role-Based Access Controls.</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-bold shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-colors">
            <Plus size={18} /> Provision User
          </button>
        </div>

        {/* TEAM GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
          {team.map((member) => (
            <div key={member.id} className={`bg-slate-900/40 border ${member.isActive ? 'border-slate-800/80 hover:border-slate-700' : 'border-rose-900/30 bg-rose-950/5'} rounded-2xl p-6 relative overflow-hidden group transition-colors`}>
              
              <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg text-white border-2 ${member.isActive ? 'bg-slate-800 border-slate-700' : 'bg-rose-900/20 border-rose-800/50 text-rose-500'}`}>
                  {member.fullName.charAt(0)}
                </div>
                
                {/* Admin Actions Dropdown (Mocked as click to toggle for UI) */}
                <button 
                  onClick={() => toggleUserAccess(member.id, member.isActive, member.role)}
                  className="text-slate-600 hover:text-white transition-colors p-1"
                  title="Toggle Access"
                >
                  <MoreVertical size={16}/>
                </button>
              </div>
              
              <h3 className={`text-lg font-bold mb-1 ${member.isActive ? 'text-white' : 'text-slate-400 line-through decoration-rose-500/50'}`}>
                {member.fullName}
              </h3>
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-4">
                <Mail size={12}/> {member.email}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-800/50">
                <span className="px-2 py-1 bg-slate-950 border border-slate-800 rounded text-[9px] font-bold uppercase tracking-widest text-blue-400 truncate max-w-[150px]">
                  {member.role.replace(/_/g, ' ')}
                </span>
                
                {member.isActive ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded">
                    <ShieldCheck size={14}/> Active
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-bold text-rose-500 bg-rose-500/10 px-2 py-1 rounded">
                    <ShieldAlert size={14}/> Revoked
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