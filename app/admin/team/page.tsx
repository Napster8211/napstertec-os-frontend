"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Users, Plus, ShieldCheck, ShieldAlert, Mail, Edit2, X, Power, Trash2, Globe, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../../services/apiClient';
import { getRoleLabel, ROLE_LABELS, TEAM_ROLE_OPTIONS } from '../../../lib/roles';

interface TeamMember {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
  siteTitle?: string | null;
  bio?: string | null;
  profileImage?: string | null;
  showOnSite?: boolean;
  hasPhoto?: boolean;
  photoUrl?: string | null;
}

const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB

const emptyForm = {
  id: '',
  fullName: '',
  email: '',
  role: 'ENGINEER',
  password: '',
  siteTitle: '',
  bio: '',
  showOnSite: false,
  photoDataUrl: null as string | null,
  photoPreview: null as string | null,
  removePhoto: false,
};

export default function TeamDirectory() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'CREATE' | 'EDIT'>('CREATE');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [photoError, setPhotoError] = useState<string | null>(null);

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

  const loadCurrentUser = async () => {
    try {
      const data = await apiClient('/auth/me');
      setCurrentUserId(data?.user?.id ?? data?.id ?? null);
    } catch {
      setCurrentUserId(null);
    }
  };

  useEffect(() => {
    loadTeam();
    loadCurrentUser();
  }, []);

  const openProvisionModal = () => {
    setModalMode('CREATE');
    setFormData(emptyForm);
    setPhotoError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (member: TeamMember) => {
    setModalMode('EDIT');
    setFormData({
      ...emptyForm,
      id: member.id,
      fullName: member.fullName,
      email: member.email,
      role: member.role,
      siteTitle: member.siteTitle || '',
      bio: member.bio || '',
      showOnSite: member.showOnSite === true,
      photoPreview: member.photoUrl || member.profileImage || null,
    });
    setPhotoError(null);
    setIsModalOpen(true);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setPhotoError("Photo must be a JPEG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("Photo is too large. Maximum size is 2 MB.");
      return;
    }

    setPhotoError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormData(prev => ({ ...prev, photoDataUrl: reader.result as string, photoPreview: reader.result as string, removePhoto: false }));
      }
    };
    reader.onerror = () => setPhotoError("Could not read the selected file. Please try again.");
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoError(null);
    setFormData(prev => ({ ...prev, photoDataUrl: null, photoPreview: null, removePhoto: true }));
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const publicPayload: Record<string, unknown> = {
        siteTitle: formData.siteTitle.trim(),
        bio: formData.bio.trim(),
        showOnSite: formData.showOnSite,
      };
      if (formData.photoDataUrl) {
        publicPayload.photoDataUrl = formData.photoDataUrl;
      } else if (modalMode === 'EDIT' && formData.removePhoto) {
        publicPayload.removePhoto = true;
      }

      if (modalMode === 'CREATE') {
        await apiClient('/team/provision', {
          method: 'POST',
          data: {
            fullName: formData.fullName.trim(),
            email: formData.email.trim(),
            password: formData.password,
            role: formData.role,
            ...publicPayload,
          }
        });
        toast.success("User Provisioned", { description: `${formData.fullName} has been added.` });
      } else {
        await apiClient(`/team/${formData.id}`, {
          method: 'PATCH',
          data: { fullName: formData.fullName.trim(), role: formData.role, ...publicPayload }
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

  const isOwnAccount = (memberId: string) => !!currentUserId && memberId === currentUserId;

  const toggleUserAccess = async (member: TeamMember) => {
    if (isOwnAccount(member.id)) {
      toast.error("Cannot Remove Own Account", { description: "You cannot remove your own account." });
      return;
    }

    const nextStatus = !member.isActive;
    setTeam(team.map(item => item.id === member.id ? { ...item, isActive: nextStatus } : item));

    try {
      await apiClient(`/team/${member.id}`, {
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
    if (isOwnAccount(member.id)) {
      toast.error("Cannot Remove Own Account", { description: "You cannot remove your own account." });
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
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-4 sm:p-6 lg:p-8 relative">
      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/60 pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex flex-wrap items-center gap-3">
              <Users className="text-blue-500" size={28} /> Squad & Access Control
            </h1>
            <p className="text-slate-400 mt-2 text-sm">Manage internal personnel and Role-Based Access Controls.</p>
          </div>
          <button 
            onClick={openProvisionModal}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-bold shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-colors w-full sm:w-auto"
          >
            <Plus size={18} /> Provision User
          </button>
        </div>

        {/* TEAM GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
          {team.map((member) => (
            <div key={member.id} className={`bg-slate-900/40 border ${member.isActive ? 'border-slate-800/80 hover:border-slate-700' : 'border-rose-900/30 bg-rose-950/5'} rounded-2xl p-6 relative overflow-hidden group transition-colors`}>
              
              <div className="flex justify-between items-start mb-4">
                {member.photoUrl ? (
                  <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-slate-700 bg-slate-800 shrink-0">
                    <Image src={member.photoUrl} alt={member.fullName} fill sizes="48px" className="object-cover object-top" unoptimized />
                  </div>
                ) : (
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg text-white border-2 ${member.isActive ? 'bg-slate-800 border-slate-700' : 'bg-rose-900/20 border-rose-800/50 text-rose-500'}`}>
                    {member.fullName.charAt(0)}
                  </div>
                )}
                
                {/* Admin Actions */}
                <div className="flex items-center gap-2">
                  <button onClick={() => openEditModal(member)} className="p-2 text-slate-500 hover:text-blue-400 bg-slate-950 rounded-lg border border-slate-800 transition-colors" title="Edit Profile">
                    <Edit2 size={14}/>
                  </button>
                  <button onClick={() => toggleUserAccess(member)} className={`p-2 rounded-lg border transition-colors ${member.isActive ? 'text-slate-500 hover:text-rose-400 bg-slate-950 border-slate-800' : 'text-rose-500 bg-rose-500/10 border-rose-500/30 hover:bg-rose-500/20'}`} title={member.isActive ? "Revoke Access" : "Restore Access"}>
                    <Power size={14}/>
                  </button>
                  <button onClick={() => deleteUser(member)} className="p-2 text-slate-500 hover:text-rose-400 bg-slate-950 rounded-lg border border-slate-800 transition-colors" title="Delete User">
                    <Trash2 size={14}/>
                  </button>
                </div>
              </div>
              
              <h3 className={`text-lg font-bold mb-1 break-words ${member.isActive ? 'text-white' : 'text-slate-400 line-through decoration-rose-500/50'}`}>
                {member.fullName}
              </h3>
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-4 min-w-0">
                <Mail size={12} className="shrink-0"/> <span className="break-all">{member.email}</span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-4 border-t border-slate-800/50">
                <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                  <span className="px-2 py-1 bg-slate-950 border border-slate-800 rounded text-[9px] font-bold uppercase tracking-widest text-blue-400 truncate max-w-[150px]">
                    {getRoleLabel(member.role)}
                  </span>
                  <span
                    className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-widest border ${member.showOnSite ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-slate-950 border-slate-800 text-slate-500'}`}
                    title={member.showOnSite ? "Shown on the public About page" : "Hidden from the public About page"}
                  >
                    {member.showOnSite ? 'On site' : 'Hidden'}
                  </span>
                </div>
                
                {member.isActive ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded shrink-0">
                    <ShieldCheck size={14}/> Active
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-bold text-rose-500 bg-rose-500/10 px-2 py-1 rounded shrink-0">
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
            <div className="bg-[#020617] border border-slate-800 p-4 sm:p-6 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95">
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
                    {TEAM_ROLE_OPTIONS.map(role => (
                      <option key={role} value={role}>{ROLE_LABELS[role]}</option>
                    ))}
                  </select>
                </div>

                {/* Only require a password when creating a new user */}
                {modalMode === 'CREATE' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Initial Password</label>
                    <input required type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
                  </div>
                )}

                {/* PUBLIC PROFILE */}
                <div className="border-t border-slate-800 pt-4 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-400">
                    <Globe size={14} /> Public profile
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Photo</label>
                    <div className="flex items-start gap-4">
                      {formData.photoPreview ? (
                        <img src={formData.photoPreview} alt="Public profile photo preview" className="w-16 h-16 rounded-full object-cover object-top border-2 border-slate-700 bg-slate-800 shrink-0" />
                      ) : (
                        <div className="w-16 h-16 rounded-full border-2 border-slate-800 bg-slate-900 flex items-center justify-center text-slate-600 shrink-0">
                          <Upload size={18} />
                        </div>
                      )}
                      <div className="flex-1 min-w-0 space-y-2">
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handlePhotoChange}
                          className="block w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-slate-800 file:text-slate-200 file:text-xs file:font-bold hover:file:bg-slate-700 cursor-pointer"
                        />
                        <p className="text-[11px] text-slate-500">JPEG, PNG or WebP. Maximum size 2 MB.</p>
                        {formData.photoPreview && (
                          <button
                            type="button"
                            onClick={handleRemovePhoto}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-md hover:bg-rose-500/20 transition-colors"
                          >
                            <Trash2 size={12} /> Remove photo
                          </button>
                        )}
                        {photoError && (
                          <p className="text-[11px] font-medium text-rose-400">{photoError}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Public title</label>
                    <input
                      type="text"
                      maxLength={200}
                      placeholder="Founder & Technical Director"
                      value={formData.siteTitle}
                      onChange={e => setFormData({...formData, siteTitle: e.target.value})}
                      className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">Shown under the name on the About page, e.g. Founder &amp; Technical Director.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Bio</label>
                    <textarea
                      rows={4}
                      maxLength={4000}
                      placeholder="Short public bio for the About page"
                      value={formData.bio}
                      onChange={e => setFormData({...formData, bio: e.target.value})}
                      className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none resize-y"
                    />
                  </div>

                  <label className="flex items-start gap-3 bg-slate-900/60 border border-slate-800 rounded-md px-3 py-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.showOnSite}
                      onChange={e => setFormData({...formData, showOnSite: e.target.checked})}
                      className="mt-0.5 h-4 w-4 accent-blue-600 cursor-pointer"
                    />
                    <span>
                      <span className="block text-sm font-medium text-white">Show on the public About page</span>
                      <span className="block text-[11px] text-slate-500">When off, this profile stays hidden on the website.</span>
                    </span>
                  </label>
                </div>
                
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
