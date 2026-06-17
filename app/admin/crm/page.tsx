"use client";

import { useEffect, useState } from 'react';
// FIXED: Added the 'X' icon to the import list to resolve the TypeScript error
import { Briefcase, Plus, MoreVertical, Building2, User, Phone, Mail, Calendar, X } from 'lucide-react';
import { toast } from 'sonner';

export default function CRMDashboard() {
  const [leads, setLeads] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newLead, setNewLead] = useState({ companyName: '', contactPerson: '', email: '', phone: '' });

  const fetchLeads = async () => {
    const token = localStorage.getItem('os_token');
    if (!token) return;

    try {
      const res = await fetch('https://napstertec-os-backend.onrender.com/api/leads', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setLeads(data.leads);
    } catch (error) {
      toast.error("Network Error", { description: "Failed to connect to the CRM pipeline." });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('os_token');

    try {
      const res = await fetch('https://napstertec-os-backend.onrender.com/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newLead)
      });
      if (res.ok) {
        toast.success("Lead Acquired", { description: `${newLead.companyName} added to pipeline.` });
        setIsModalOpen(false);
        setNewLead({ companyName: '', contactPerson: '', email: '', phone: '' });
        fetchLeads();
      } else {
        toast.error("System Error", { description: "Failed to add lead." });
      }
    } catch (error) {
      toast.error("Network Error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    const token = localStorage.getItem('os_token');
    
    // Optimistic UI update for instant feedback
    setLeads(leads.map(lead => lead.id === id ? { ...lead, status: newStatus } : lead));

    try {
      const res = await fetch(`https://napstertec-os-backend.onrender.com/api/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (!res.ok) {
        toast.error("Sync Failed", { description: "Reverting status." });
        fetchLeads(); // Revert on failure
      } else {
        toast.success("Pipeline Updated");
      }
    } catch (error) {
      fetchLeads();
    }
  };

  // UPGRADED: Perfectly aligns with your Prisma enum stages
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'NEW_LEAD': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'CONTACTED': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'DEMO_SCHEDULED': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'PROPOSAL_SENT': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'NEGOTIATION': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'CLOSED_WON': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'REJECTED': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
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
            <Briefcase className="text-blue-500" size={32} />
            CRM Pipeline
          </h1>
          <p className="text-slate-400 mt-2 text-sm max-w-2xl">
            Track incoming prospects, manage client communications, and monitor deal velocity.
          </p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)]"
        >
          <Plus size={16} />
          New Lead
        </button>
      </div>

      {/* CRM Data Grid */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl overflow-visible backdrop-blur-sm min-h-[400px]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-950/50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-800/80">
              <tr>
                <th className="px-6 py-4">Client / Company</th>
                <th className="px-6 py-4">Contact Info</th>
                <th className="px-6 py-4">Pipeline Status</th>
                <th className="px-6 py-4">Timeline</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    No leads in the pipeline. Click "New Lead" to acquire targets.
                  </td>
                </tr>
              ) : leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-800/20 transition-colors group">
                  
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-slate-200 font-bold flex items-center gap-2">
                        <Building2 size={14} className="text-slate-500" /> {lead.companyName}
                      </span>
                      <span className="text-slate-400 mt-1 flex items-center gap-2 text-xs">
                        <User size={12} /> {lead.contactPerson}
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1 text-xs">
                      <span className="flex items-center gap-2 hover:text-blue-400 transition-colors cursor-pointer"><Mail size={12}/> {lead.email}</span>
                      {lead.phone && <span className="flex items-center gap-2 hover:text-blue-400 transition-colors cursor-pointer"><Phone size={12}/> {lead.phone}</span>}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    {/* UPGRADED: Dropdown perfectly matches your Prisma Enum */}
                    <select 
                      value={lead.status}
                      onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                      className={`text-xs font-mono font-bold px-3 py-1.5 rounded-md border appearance-none cursor-pointer outline-none transition-colors ${getStatusColor(lead.status)}`}
                    >
                      <option value="NEW_LEAD" className="bg-slate-900 text-slate-300">NEW LEAD</option>
                      <option value="CONTACTED" className="bg-slate-900 text-slate-300">CONTACTED</option>
                      <option value="DEMO_SCHEDULED" className="bg-slate-900 text-slate-300">DEMO SCHEDULED</option>
                      <option value="PROPOSAL_SENT" className="bg-slate-900 text-slate-300">PROPOSAL SENT</option>
                      <option value="NEGOTIATION" className="bg-slate-900 text-slate-300">NEGOTIATION</option>
                      <option value="CLOSED_WON" className="bg-slate-900 text-slate-300">CLOSED WON</option>
                      <option value="REJECTED" className="bg-slate-900 text-slate-300">REJECTED</option>
                    </select>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex flex-col text-xs">
                      <span className="text-slate-500">Added: {new Date(lead.createdAt).toLocaleDateString()}</span>
                      {lead.nextFollowUp && (
                        <span className="text-amber-400/90 mt-1 flex items-center gap-1 font-medium">
                          <Calendar size={12}/> {new Date(lead.nextFollowUp).toLocaleDateString()}
                        </span>
                      )}
                    </div>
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

      {/* --- ADD LEAD MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#020617] border border-slate-800 p-6 rounded-xl w-full max-w-md shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-white tracking-tight">Acquire New Lead</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleCreateLead} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Company / Organization</label>
                <input required type="text" value={newLead.companyName} onChange={e => setNewLead({...newLead, companyName: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Primary Contact Person</label>
                <input required type="text" value={newLead.contactPerson} onChange={e => setNewLead({...newLead, contactPerson: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Email Address</label>
                  <input required type="email" value={newLead.email} onChange={e => setNewLead({...newLead, email: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Phone Number</label>
                  <input type="tel" value={newLead.phone} onChange={e => setNewLead({...newLead, phone: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500" />
                </div>
              </div>
              
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm rounded-md">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-md flex justify-center items-center">
                  {isSubmitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Inject Lead"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}