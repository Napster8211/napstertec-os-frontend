"use client";

import { useState, useEffect } from 'react';
import { 
  Users, Search, Building2, User, Mail, 
  ShieldCheck, ShieldAlert, Key, Plus, X, Calendar
} from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../../services/apiClient';

interface ClientAccount {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  profileImage?: string | null;
}

export default function ClientManagementHub() {
  const [clients, setClients] = useState<ClientAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newClient, setNewClient] = useState({
    fullName: '',
    email: '',
    initialPassword: ''
  });

  const loadClients = async () => {
    try {
      const data = await apiClient('/clients');
      setClients(data.clients || []);
    } catch (error: any) {
      toast.error("Could not load clients", { description: error.message || "Please try again." });
      setClients([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadClients();
  }, []);

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await apiClient('/team/provision', {
        method: 'POST',
        data: {
          fullName: newClient.fullName.trim(),
          email: newClient.email.trim(),
          password: newClient.initialPassword,
          role: 'CLIENT'
        }
      });

      toast.success("Client Provisioned", { description: `${newClient.fullName} can now log into the portal.` });
      setIsModalOpen(false);
      setNewClient({ fullName: '', email: '', initialPassword: '' });
      await loadClients();
    } catch (error: any) {
      toast.error("Provisioning Failed", { description: error.message || "Could not create client account." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const togglePortalAccess = async (client: ClientAccount) => {
    const nextStatus = !client.isActive;
    setClients(prev => prev.map(c => c.id === client.id ? { ...c, isActive: nextStatus } : c));
    try {
      await apiClient(`/team/${client.id}`, {
        method: 'PATCH',
        data: { isActive: nextStatus }
      });
      if (nextStatus) {
        toast.success("Clearance Granted", { description: "Client can access the Success Platform." });
      } else {
        toast.error("Clearance Revoked", { description: "Client is locked out." });
      }
    } catch (error: any) {
      toast.error("Operation Failed", { description: error.message || "Could not update access." });
      loadClients();
    }
  };

  const query = searchQuery.toLowerCase();
  const filteredClients = clients.filter(c =>
    (c.fullName || '').toLowerCase().includes(query) ||
    (c.email || '').toLowerCase().includes(query)
  );
  const activePortals = clients.filter(c => c.isActive).length;
  const newThisMonth = clients.filter(c => {
    const created = new Date(c.createdAt);
    const now = new Date();
    return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
  }).length;

  if (isLoading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-screen-2xl mx-auto space-y-8 relative z-10 flex flex-col lg:h-[calc(100vh-4rem)]">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 border-b border-slate-800/60 pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex flex-wrap items-center gap-3">
              <Users className="text-blue-500" size={28} />
              Client Database
            </h1>
            <p className="text-slate-400 mt-2 text-sm">
              Manage client portal accounts and security clearances.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative w-full sm:w-auto">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search clients..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white focus:border-blue-500 outline-none w-full sm:w-64 transition-colors"
              />
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-bold shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-colors"
            >
              <Plus size={18} /> Add Client
            </button>
          </div>
        </div>

        {/* METRICS ROW */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 shrink-0">
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Total Clients</p>
              <p className="text-xl font-bold text-white">{clients.length}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Building2 size={20} className="text-blue-500" />
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Active Portals</p>
              <p className="text-xl font-bold text-white">{activePortals}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <ShieldCheck size={20} className="text-emerald-500" />
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Added This Month</p>
              <p className="text-xl font-bold text-white">{newThisMonth}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <Calendar size={20} className="text-purple-500" />
            </div>
          </div>
        </div>

        {/* CLIENT DATABASE LIST */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl overflow-visible backdrop-blur-sm min-h-[400px] animate-in fade-in duration-300">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm text-slate-400">
              <thead className="bg-slate-950/50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-800/80">
                <tr>
                  <th className="px-6 py-4">Client</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4">Portal Clearance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {filteredClients.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                      No client accounts found.
                    </td>
                  </tr>
                ) : filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-800/20 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-slate-200 font-bold flex items-center gap-2">
                          <User size={14} className="text-slate-500" /> {client.fullName}
                        </span>
                        <span className="text-[10px] text-blue-400 mt-1 uppercase tracking-wider">{client.role}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-2 text-xs hover:text-blue-400 transition-colors">
                        <Mail size={12}/> {client.email}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300">
                        <Calendar size={12} /> {new Date(client.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {client.isActive ? (
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded">
                            <ShieldCheck size={12} /> Granted
                          </span>
                          <button onClick={() => togglePortalAccess(client)} className="text-xs text-rose-500 hover:text-rose-400 hover:underline transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                            Revoke
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-500/10 border border-slate-500/20 px-2.5 py-1 rounded">
                            <ShieldAlert size={12} /> Restricted
                          </span>
                          <button onClick={() => togglePortalAccess(client)} className="text-xs text-emerald-500 hover:text-emerald-400 hover:underline transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 flex items-center gap-1">
                            <Key size={12} /> Grant Access
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* --- ADD CLIENT MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#020617] border border-slate-800 p-4 sm:p-6 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-white tracking-tight">Provision Client Account</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleAddClient} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
                <input required type="text" value={newClient.fullName} onChange={e => setNewClient({...newClient, fullName: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Login Email</label>
                <input required type="email" value={newClient.email} onChange={e => setNewClient({...newClient, email: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
              </div>

              <div className="p-4 border border-blue-500/20 bg-blue-500/5 rounded-lg mt-4">
                <h4 className="text-sm font-bold text-blue-400 mb-3 flex items-center gap-2"><Key size={14}/> Portal Security Credentials</h4>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Initial Password</label>
                  <input required type="password" placeholder="Set temporary password" value={newClient.initialPassword} onChange={e => setNewClient({...newClient, initialPassword: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
                </div>
              </div>
              
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-md transition-colors">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-md flex justify-center items-center transition-colors">
                  {isSubmitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Deploy Client Portal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
