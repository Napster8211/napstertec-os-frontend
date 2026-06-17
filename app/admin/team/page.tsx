"use client";

import { useEffect, useState } from 'react';
import { ShieldCheck, UserPlus, MoreVertical, Mail, X, Pencil, Trash2, PowerOff } from 'lucide-react';
import { toast } from 'sonner';

export default function TeamMatrix() {
  const [team, setTeam] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // UI States
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  
  // Provision Modal State
  const [isProvisionModalOpen, setIsProvisionModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [provisionForm, setProvisionForm] = useState({ fullName: '', email: '', password: '', role: 'ENGINEER', bio: '', profileImage: '' });

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ id: '', fullName: '', role: 'ENGINEER', bio: '', profileImage: '' });

  const fetchTeam = async () => {
    const token = localStorage.getItem('os_token');
    if (!token) return;
    try {
      const res = await fetch('https://napstertec-os-backend.onrender.com/api/team', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setTeam(data.team);
    } catch (error) {
      toast.error("Network Error", { description: "Failed to connect to the cloud engine." });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchTeam(); }, []);

  // --- ACTIONS ---

  const handleProvision = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('os_token');
    try {
      const res = await fetch('https://napstertec-os-backend.onrender.com/api/team/provision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(provisionForm)
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Personnel Provisioned", { description: `${provisionForm.fullName} granted access.` });
        setIsProvisionModalOpen(false);
        setProvisionForm({ fullName: '', email: '', password: '', role: 'ENGINEER', bio: '', profileImage: '' });
        fetchTeam(); 
      } else toast.error("Provisioning Failed", { description: data.error });
    } catch (error) { toast.error("System Error"); } finally { setIsSubmitting(false); }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(true);
    const token = localStorage.getItem('os_token');
    try {
      const res = await fetch(`https://napstertec-os-backend.onrender.com/api/team/${editForm.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          fullName: editForm.fullName,
          role: editForm.role,
          bio: editForm.bio,
          profileImage: editForm.profileImage
        })
      });
      if (res.ok) {
        toast.success("Dossier Updated");
        setIsEditModalOpen(false);
        fetchTeam();
      } else toast.error("Update Failed");
    } catch (error) { toast.error("System Error"); } finally { setIsEditing(false); }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    setActiveMenuId(null);
    const token = localStorage.getItem('os_token');
    try {
      const res = await fetch(`https://napstertec-os-backend.onrender.com/api/team/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ isActive: !currentStatus })
      });
      if (res.ok) {
        toast.success(currentStatus ? "Access Suspended" : "Access Reactivated");
        fetchTeam();
      }
    } catch (error) { toast.error("System Error"); }
  };

  const handleDelete = async (id: string) => {
    setActiveMenuId(null);
    if (!confirm("CRITICAL: Are you sure you want to permanently revoke this keycard? This cannot be undone.")) return;
    
    const token = localStorage.getItem('os_token');
    try {
      const res = await fetch(`https://napstertec-os-backend.onrender.com/api/team/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success("Keycard Revoked", { description: "User has been purged from the matrix." });
        fetchTeam();
      }
    } catch (error) { toast.error("System Error"); }
  };

  const openEdit = (user: any) => {
    setActiveMenuId(null);
    setEditForm({ id: user.id, fullName: user.fullName, role: user.role, bio: user.bio || '', profileImage: user.profileImage || '' });
    setIsEditModalOpen(true);
  };


  if (isLoading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative">
      
      {/* Header */}
      <div className="flex justify-between items-end pb-6 border-b border-slate-800/60">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <ShieldCheck className="text-blue-500" size={32} /> Team Matrix
          </h1>
          <p className="text-slate-400 mt-2 text-sm max-w-2xl">Manage system clearance, role assignments, and dossiers.</p>
        </div>
        <button onClick={() => setIsProvisionModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)]">
          <UserPlus size={16} /> Provision New User
        </button>
      </div>

      {/* Data Table */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl overflow-visible backdrop-blur-sm min-h-[400px]">
        <table className="w-full text-left text-sm text-slate-400">
          <thead className="bg-slate-950/50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-800/80">
            <tr>
              <th className="px-6 py-4">Personnel</th>
              <th className="px-6 py-4">Security Role</th>
              <th className="px-6 py-4">System Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {team.map((user) => (
              <tr key={user.id} className="hover:bg-slate-800/20 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-slate-200 font-medium">{user.fullName}</span>
                    <span className="text-slate-500 text-xs flex items-center gap-1 mt-0.5"><Mail size={12} /> {user.email}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    {user.role.replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {user.isActive ? (
                    <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />ACTIVE</div>
                  ) : (
                    <div className="flex items-center gap-2 text-rose-400 text-xs font-medium"><div className="w-1.5 h-1.5 rounded-full bg-rose-500" />SUSPENDED</div>
                  )}
                </td>
                <td className="px-6 py-4 text-right relative">
                  <button 
                    onClick={() => setActiveMenuId(activeMenuId === user.id ? null : user.id)}
                    className="p-2 text-slate-500 hover:text-white transition-colors rounded-lg hover:bg-slate-800"
                  >
                    <MoreVertical size={16} />
                  </button>

                  {/* Context Menu Dropdown */}
                  {activeMenuId === user.id && (
                    <div className="absolute right-8 top-10 w-48 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95">
                      <button onClick={() => openEdit(user)} className="w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white flex items-center gap-2">
                        <Pencil size={14} /> Edit Dossier
                      </button>
                      <button onClick={() => handleToggleStatus(user.id, user.isActive)} className="w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white flex items-center gap-2">
                        <PowerOff size={14} className={user.isActive ? "text-amber-500" : "text-emerald-500"} /> 
                        {user.isActive ? "Suspend Access" : "Reactivate Access"}
                      </button>
                      <div className="h-px bg-slate-800 my-1" />
                      <button onClick={() => handleDelete(user.id)} className="w-full text-left px-4 py-2 text-sm text-rose-500 hover:bg-slate-800 hover:text-rose-400 flex items-center gap-2">
                        <Trash2 size={14} /> Revoke Keycard
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- EDIT DOSSIER MODAL --- */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#020617] border border-slate-800 p-6 rounded-xl w-full max-w-md shadow-2xl animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-white tracking-tight">Update Personnel Dossier</h2>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
                <input required type="text" value={editForm.fullName} onChange={e => setEditForm({...editForm, fullName: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Security Role</label>
                  <select value={editForm.role} onChange={e => setEditForm({...editForm, role: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500">
                    <option value="EXECUTIVE_TECHNICAL_DIRECTOR">Director</option>
                    <option value="ENGINEER">Engineer</option>
                    <option value="BUSINESS_DEVELOPMENT">Biz Dev</option>
                    <option value="MARKETING">Marketing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Image Path</label>
                  <input type="text" value={editForm.profileImage} onChange={e => setEditForm({...editForm, profileImage: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Professional Bio</label>
                <textarea rows={4} value={editForm.bio} onChange={e => setEditForm({...editForm, bio: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 resize-none" />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm rounded-md">Cancel</button>
                <button type="submit" disabled={isEditing} className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-md flex justify-center items-center">
                  {isEditing ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- PROVISION MODAL (Kept identical to previous but condensed for space) --- */}
      {isProvisionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          {/* ... Your existing provision modal content remains here ... */}
          <div className="bg-[#020617] border border-slate-800 p-6 rounded-xl w-full max-w-md shadow-2xl animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-white tracking-tight">Provision New Personnel</h2>
              <button onClick={() => setIsProvisionModalOpen(false)} className="text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleProvision} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
                <input required type="text" value={provisionForm.fullName} onChange={e => setProvisionForm({...provisionForm, fullName: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Email Address</label>
                <input required type="email" value={provisionForm.email} onChange={e => setProvisionForm({...provisionForm, email: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Temporary Password</label>
                <input required type="password" value={provisionForm.password} onChange={e => setProvisionForm({...provisionForm, password: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Security Role</label>
                  <select value={provisionForm.role} onChange={e => setProvisionForm({...provisionForm, role: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors">
                    <option value="ENGINEER">Engineer</option>
                    <option value="BUSINESS_DEVELOPMENT">Business Development</option>
                    <option value="MARKETING">Marketing</option>
                    <option value="CLIENT">Client Portal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Local Image Path</label>
                  <input type="text" placeholder="e.g., /team/photo.jpg" value={provisionForm.profileImage} onChange={e => setProvisionForm({...provisionForm, profileImage: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Professional Bio</label>
                <textarea rows={3} value={provisionForm.bio} onChange={e => setProvisionForm({...provisionForm, bio: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors resize-none" />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsProvisionModalOpen(false)} className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-md transition-colors">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium rounded-md transition-colors flex justify-center items-center">
                  {isSubmitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Deploy Keycard"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}