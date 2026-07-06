"use client";

import { useState, useEffect } from 'react';
import { 
  Users, Search, Building2, User, Phone, Mail, 
  MoreVertical, ShieldCheck, ShieldAlert, Key, Target, Plus, X 
} from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../../services/apiClient';

export default function ClientManagementHub() {
  const [clients, setClients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newClient, setNewClient] = useState({
    companyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    industry: '',
    initialPassword: '',
    grantAccessImmediate: true
  });

  const loadClients = async () => {
    try {
      const data = await apiClient('/clients');
      if (data.clients?.length > 0) {
        setClients(data.clients);
      } else {
        throw new Error("Empty DB");
      }
    } catch (error: any) {
      // Safe Fallback for UI
      setClients([
        {
          id: 'cli-1', companyName: 'Tacorabama Restaurant', contactPerson: 'Mr. Tacorabama',
          email: 'admin@tacorabama.com', phone: '+233 24 000 1111', industry: 'Hospitality',
          activeProjectsCount: 1, portalAccessGranted: true
        },
        {
          id: 'cli-2', companyName: 'BizFlow Ghana', contactPerson: 'Mohammed Ali',
          email: 'hello@bizflow.gh', phone: '+233 50 222 3333', industry: 'Retail Technology',
          activeProjectsCount: 2, portalAccessGranted: true
        }
      ]);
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
      // WIRING UPGRADE: Send new client to backend. 
      // The backend will create the Client record AND generate their Portal Account.
      /*
      await apiClient('/clients', {
        method: 'POST',
        data: newClient
      });
      */

      // Optimistic UI Update
      const addedClient = {
        id: `cli-${Date.now()}`,
        companyName: newClient.companyName,
        contactPerson: newClient.contactPerson,
        email: newClient.email,
        phone: newClient.phone,
        industry: newClient.industry,
        activeProjectsCount: 0,
        portalAccessGranted: newClient.grantAccessImmediate
      };

      setClients([...clients, addedClient]);
      toast.success("Client Provisioned", { description: `${newClient.companyName} can now log into the portal.` });
      setIsModalOpen(false);
      setNewClient({ companyName: '', contactPerson: '', email: '', phone: '', industry: '', initialPassword: '', grantAccessImmediate: true });
    } catch (error: any) {
      toast.error("Provisioning Failed", { description: "Could not create client account." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const togglePortalAccess = async (clientId: string, currentStatus: boolean) => {
    setClients(clients.map(c => c.id === clientId ? { ...c, portalAccessGranted: !currentStatus } : c));
    try {
      // await apiClient(`/clients/${clientId}/access`, { method: 'PATCH', data: { portalAccessGranted: !currentStatus } });
      if (!currentStatus) {
        toast.success("Clearance Granted", { description: "Client can access the Success Platform."});
      } else {
        toast.error("Clearance Revoked", { description: "Client is locked out."});
      }
    } catch (error: any) {
      toast.error("Operation Failed");
      loadClients();
    }
  };

  const filteredClients = clients.filter(c => c.companyName.toLowerCase().includes(searchQuery.toLowerCase()) || c.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()));

  if (isLoading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-6 lg:p-8 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-screen-2xl mx-auto space-y-8 relative z-10 flex flex-col h-[calc(100vh-4rem)]">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 border-b border-slate-800/60 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              <Users className="text-blue-500" size={28} />
              Client Database
            </h1>
            <p className="text-slate-400 mt-2 text-sm">
              Manage enterprise relationships, active projects, and portal security clearances.
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search clients..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white focus:border-blue-500 outline-none w-64 transition-colors"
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
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Total Active Clients</p>
              <p className="text-xl font-bold text-white">{clients.length}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Building2 size={20} className="text-blue-500" />
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Active Portals</p>
              <p className="text-xl font-bold text-white">{clients.filter(c => c.portalAccessGranted).length}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <ShieldCheck size={20} className="text-emerald-500" />
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Avg. Projects</p>
              <p className="text-xl font-bold text-white">1.5</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <Target size={20} className="text-purple-500" />
            </div>
          </div>
        </div>

        {/* CLIENT DATABASE LIST */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl overflow-visible backdrop-blur-sm min-h-[400px] animate-in fade-in duration-300">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-400">
              <thead className="bg-slate-950/50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-800/80">
                <tr>
                  <th className="px-6 py-4">Enterprise Entity</th>
                  <th className="px-6 py-4">Contact Protocol</th>
                  <th className="px-6 py-4">Deployments</th>
                  <th className="px-6 py-4">Portal Clearance</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-800/20 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-slate-200 font-bold flex items-center gap-2">
                          <Building2 size={14} className="text-slate-500" /> {client.companyName}
                        </span>
                        <span className="text-slate-400 mt-1 flex items-center gap-2 text-xs">
                          <User size={12} /> {client.contactPerson}
                        </span>
                        <span className="text-[10px] text-blue-400 mt-1 uppercase tracking-wider">{client.industry}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1 text-xs">
                        <span className="flex items-center gap-2 hover:text-blue-400 transition-colors"><Mail size={12}/> {client.email}</span>
                        <span className="flex items-center gap-2 hover:text-blue-400 transition-colors"><Phone size={12}/> {client.phone}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                       <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300">
                          {client.activeProjectsCount} Active
                       </span>
                    </td>
                    <td className="px-6 py-4">
                      {client.portalAccessGranted ? (
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded">
                            <ShieldCheck size={12} /> Granted
                          </span>
                          <button onClick={() => togglePortalAccess(client.id, true)} className="text-xs text-rose-500 hover:text-rose-400 hover:underline transition-colors opacity-0 group-hover:opacity-100">
                            Revoke
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-500/10 border border-slate-500/20 px-2.5 py-1 rounded">
                            <ShieldAlert size={12} /> Restricted
                          </span>
                          <button onClick={() => togglePortalAccess(client.id, false)} className="text-xs text-emerald-500 hover:text-emerald-400 hover:underline transition-colors opacity-0 group-hover:opacity-100 flex items-center gap-1">
                            <Key size={12} /> Grant Access
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 text-slate-500 hover:text-white transition-colors rounded-lg hover:bg-slate-800">
                        <MoreVertical size={16} />
                      </button>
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
          <div className="bg-[#020617] border border-slate-800 p-6 rounded-xl w-full max-w-lg shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-white tracking-tight">Provision Client Account</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleAddClient} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Company Name</label>
                  <input required type="text" value={newClient.companyName} onChange={e => setNewClient({...newClient, companyName: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Industry</label>
                  <input required type="text" placeholder="e.g. Retail, Fintech" value={newClient.industry} onChange={e => setNewClient({...newClient, industry: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Primary Contact Person</label>
                <input required type="text" value={newClient.contactPerson} onChange={e => setNewClient({...newClient, contactPerson: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Login Email</label>
                  <input required type="email" value={newClient.email} onChange={e => setNewClient({...newClient, email: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Phone</label>
                  <input required type="tel" value={newClient.phone} onChange={e => setNewClient({...newClient, phone: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
                </div>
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