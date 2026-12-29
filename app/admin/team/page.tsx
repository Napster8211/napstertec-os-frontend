"use client";

import { useState, useEffect } from 'react';
import { Users, Plus, ShieldCheck, Mail, Activity, ShieldAlert, Edit2, X, Power, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../../services/apiClient';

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

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'CREATE' | 'EDIT'>('CREATE');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ id: '', fullName: '', email: '', role: 'ENGINEER', password: '' });

  const loadTeam = async () => {
    try {
      const data = await apiClient('/team');
      setTeam(data.team || []);
    } catch (error: any) {
      toast.error("Could not load team", { description: error.message || "Please try again." });
      setTeam([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
  }, []);

  const openProvisionModal = () => {
    setModalMode('CREATE');
    setFormData({ id: '', fullName: '', email: '', role: 'ENGINEER', password: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (member: TeamMember) => {
    setModalMode('EDIT');
    setFormData({ id: member.id, fullName: member.fullName, email: member.email, role: member.role, password: '' });
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (modalMode === 'CREATE') {
        await apiClient('/team/provision', {
          method: 'POST',
          data: {
            fullName: formData.fullName.trim(),
            email: formData.email.trim(),
            password: formData.password,
            role: formData.role
          }
        });
        toast.success("User Provisioned", { description: `${formData.fullName} has been added.` });
      } else {
        await apiClient(`/team/${formData.id}`, {
          method: 'PATCH',
          data: { fullName: formData.fullName.trim(), role: formData.role }
        });
        toast.success("Profile Updated", { description: `Changes saved for ${formData.fullName}.` });
      }
      setIsModalOpen(false);
      await loadTeam();
    } catch (error: any) {
      toast.error("Operation Failed", { description: error.message || "Could not save to database." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleUserAccess = async (userId: string, currentStatus: boolean, role: string) => {
    if (role === 'EXECUTIVE_TECHNICAL_DIRECTOR') {
      toast.error("Security Override", { description: "Cannot revoke Executive Director clearance." });
      return;
    }

    const nextStatus = !currentStatus;
    setTeam(team.map(member => member.id === userId ? { ...member, isActive: nextStatus } : member));

    try {
      await apiClient(`/team/${userId}`, {
        method: 'PATCH',
        data: { isActive: nextStatus }
      });
      if (nextStatus) {
        toast.success("Access Granted", { description: "User system clearance restored." });
      } else {
        toast.error("Access Revoked", { description: "User locked out of NapsterTec OS." });
      }
    } catch (error: any) {
      toast.error("Sync Failed", { description: error.message || "Reverting security status." });
      loadTeam();
    }
  };

  const deleteUser = async (member: TeamMember) => {
    if (member.role === 'EXECUTIVE_TECHNICAL_DIRECTOR') {
      toast.error("Security Override", { description: "Cannot delete Executive Director clearance." });
      return;
    }
    if (!window.confirm(`Delete ${member.fullName}? This cannot be undone.`)) return;
    try {
      await apiClient(`/team/${member.id}`, { method: 'DELETE' });
      setTeam(prev => prev.filter(m => m.id !== member.id));
      toast.success("User Deleted", { description: `${member.fullName} was removed.` });
    } catch (error: any) {
      toast.error("Delete Failed", { description: error.message || "Could not delete user." });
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
              <Users className="text-blue-500" size={28} /> Squad & Access Control
            </h1>
            <p className="text-slate-400 mt-2 text-sm">Manage internal personnel and Role-Based Access Controls.</p>
          </div>
          <button 
            onClick={openProvisionModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-bold shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-colors"
          >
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
                
                {/* Admin Actions */}
                <div className="flex items-center gap-2">
                  <button onClick={() => openEditModal(member)} className="p-2 text-slate-500 hover:text-blue-400 bg-slate-950 rounded-lg border border-slate-800 transition-colors" title="Edit Profile">
                    <Edit2 size={14}/>
                  </button>
                  <button onClick={() => toggleUserAccess(member.id, member.isActive, member.role)} className={`p-2 rounded-lg border transition-colors ${member.isActive ? 'text-slate-500 hover:text-rose-400 bg-slate-950 border-slate-800' : 'text-rose-500 bg-rose-500/10 border-rose-500/30 hover:bg-rose-500/20'}`} title={member.isActive ? "Revoke Access" : "Restore Access"}>
                    <Power size={14}/>
                  </button>
                  <button onClick={() => deleteUser(member)} className="p-2 text-slate-500 hover:text-rose-400 bg-slate-950 rounded-lg border border-slate-800 transition-colors" title="Delete User">
                    <Trash2 size={14}/>
                  </button>
                </div>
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

        {/* --- PROVISION / EDIT MODAL --- */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-[#020617] border border-slate-800 p-6 rounded-xl w-full max-w-md shadow-2xl animate-in zoom-in-95">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  {modalMode === 'CREATE' ? 'Provision New User' : 'Edit Access Profile'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
              </div>
              
              <form onSubmit={handleModalSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
                  <input required type="text" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Secure Email</label>
                  <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} disabled={modalMode === 'EDIT'} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none disabled:opacity-60 disabled:cursor-not-allowed" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">System Role (RBAC)</label>
                  <select 
                    value={formData.role} 
                    onChange={e => setFormData({...formData, role: e.target.value})} 
                    className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none cursor-pointer appearance-none font-bold"
                  >
                    <option value="ENGINEER">ENGINEER</option>
                    <option value="BUSINESS_DEVELOPMENT">BUSINESS DEVELOPMENT</option>
                    <option value="MARKETING">MARKETING</option>
                    <option value="EXECUTIVE_TECHNICAL_DIRECTOR">EXECUTIVE TECHNICAL DIRECTOR</option>
                  </select>
                </div>

                {/* Only require a password when creating a new user */}
                {modalMode === 'CREATE' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Initial Password</label>
                    <input required type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
                  </div>
                )}
                
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-md transition-colors">Cancel</button>
                  <button type="submit" disabled={isSubmitting} className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-md flex justify-center items-center transition-colors">
                    {isSubmitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : modalMode === 'CREATE' ? 'Provision' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}