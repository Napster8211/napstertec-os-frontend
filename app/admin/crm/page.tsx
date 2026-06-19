"use client";

import { useEffect, useState } from 'react';
import { 
  Briefcase, Plus, MoreVertical, Building2, User, Phone, Mail, 
  Calendar, X, Network, Search, Filter, DollarSign, LayoutList, KanbanSquare 
} from 'lucide-react';
import { toast } from 'sonner';
import { LeadStage } from '../../../types'; // Assuming types are correctly mapped

export default function CRMDashboard() {
  const [leads, setLeads] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'LIST' | 'KANBAN'>('KANBAN');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newLead, setNewLead] = useState({ companyName: '', contactPerson: '', email: '', phone: '', estimatedValue: 0 });

  const fetchLeads = async () => {
    const token = localStorage.getItem('os_token');
    if (!token) return;

    try {
      const res = await fetch('https://napstertec-os-backend.onrender.com/api/leads', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        // Fallback mock data if DB is empty to show the UI
        setLeads(data.leads?.length > 0 ? data.leads : [
          { id: 'ld-1', companyName: 'Northern Logistics Co.', contactPerson: 'Kwame Mensah', email: 'kwame@nlogistics.com', phone: '+233 24 123 4567', status: 'PROPOSAL_SENT', estimatedValue: 12500, createdAt: new Date().toISOString() },
          { id: 'ld-2', companyName: 'Tamale Tech Hub', contactPerson: 'Aisha Sulemana', email: 'aisha@tamaletech.org', phone: '+233 20 987 6543', status: 'NEW_LEAD', estimatedValue: 28000, createdAt: new Date().toISOString() }
        ]);
      }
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
        body: JSON.stringify({ ...newLead, status: 'NEW_LEAD' })
      });
      
      if (res.ok) {
        toast.success("Lead Acquired", { description: `${newLead.companyName} added to pipeline.` });
        setIsModalOpen(false);
        setNewLead({ companyName: '', contactPerson: '', email: '', phone: '', estimatedValue: 0 });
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
    
    // Optimistic UI update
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
        // Blueprint Workflow: If converted to Closed Won, prompt Client conversion
        if (newStatus === 'CLOSED_WON') {
            toast.success("Deal Won!", { description: "Lead is ready to be converted to an Active Client."});
        }
      }
    } catch (error) {
      fetchLeads();
    }
  };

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

  const pipelineColumns: { id: LeadStage; title: string; color: string }[] = [
    { id: 'NEW_LEAD', title: 'New Leads', color: 'border-blue-500' },
    { id: 'DISCOVERY_CALL', title: 'Discovery', color: 'border-amber-500' },
    { id: 'PROPOSAL_SENT', title: 'Proposal Sent', color: 'border-purple-500' },
    { id: 'NEGOTIATION', title: 'Negotiation', color: 'border-orange-500' },
    { id: 'CLOSED_WON', title: 'Closed Won', color: 'border-emerald-500' }
  ];

  const totalPipelineValue = leads.reduce((acc, lead) => acc + (Number(lead.estimatedValue) || 0), 0);
  const filteredLeads = leads.filter(l => l.companyName.toLowerCase().includes(searchQuery.toLowerCase()));

  if (isLoading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-6 lg:p-8 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-screen-2xl mx-auto space-y-8 relative z-10 flex flex-col h-[calc(100vh-4rem)]">
        
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 border-b border-slate-800/60 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              <Network className="text-blue-500" size={28} />
              CRM Pipeline
            </h1>
            <p className="text-slate-400 mt-2 text-sm">
              Manage prospects, estimate deal values, and track conversion stages.
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search leads..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:border-blue-500 outline-none w-64 transition-colors"
              />
            </div>
            
            <div className="flex bg-slate-900 border border-slate-800 rounded-lg p-1">
              <button 
                onClick={() => setViewMode('KANBAN')} 
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'KANBAN' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <KanbanSquare size={16} />
              </button>
              <button 
                onClick={() => setViewMode('LIST')} 
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'LIST' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <LayoutList size={16} />
              </button>
            </div>

            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-bold shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-colors"
            >
              <Plus size={16} /> New Lead
            </button>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 shrink-0">
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Total Pipeline Value</p>
              <p className="text-xl font-bold text-white">GHS {totalPipelineValue.toLocaleString()}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <DollarSign size={20} className="text-emerald-500" />
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Active Prospects</p>
              <p className="text-xl font-bold text-white">{leads.length}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Building2 size={20} className="text-blue-500" />
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Conversion Target</p>
              <p className="text-xl font-bold text-white">45.0%</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <Network size={20} className="text-purple-500" />
            </div>
          </div>
        </div>

        {/* --- VIEW ROUTER --- */}
        {viewMode === 'KANBAN' ? (
          /* KANBAN BOARD */
          <div className="flex-1 flex overflow-x-auto gap-6 pb-4 no-scrollbar items-start animate-in fade-in duration-300">
            {pipelineColumns.map((column) => {
              // Normalize status mapping to fit the 5 core Kanban columns
              let columnLeads = filteredLeads.filter(l => l.status === column.id);
              if (column.id === 'NEW_LEAD') {
                 columnLeads = filteredLeads.filter(l => l.status === 'NEW_LEAD' || l.status === 'CONTACTED');
              } else if (column.id === 'DISCOVERY_CALL') {
                 columnLeads = filteredLeads.filter(l => l.status === 'DISCOVERY_CALL' || l.status === 'DEMO_SCHEDULED');
              }
              
              const columnValue = columnLeads.reduce((acc, lead) => acc + (Number(lead.estimatedValue) || 0), 0);

              return (
                <div key={column.id} className="flex-shrink-0 w-80 flex flex-col h-full">
                  <div className={`bg-slate-900/80 border border-slate-800 rounded-t-xl p-3 border-t-2 ${column.color}`}>
                    <div className="flex justify-between items-center mb-1">
                      <h3 className="text-sm font-bold text-white">{column.title}</h3>
                      <span className="text-xs font-bold text-slate-500 bg-slate-950 px-2 py-0.5 rounded-full border border-slate-800">
                        {columnLeads.length}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 font-medium">GHS {columnValue.toLocaleString()}</p>
                  </div>

                  <div className="bg-slate-900/40 border-x border-b border-slate-800 rounded-b-xl flex-1 overflow-y-auto p-3 space-y-3">
                    {columnLeads.map((lead) => (
                      <div key={lead.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 hover:border-slate-700 hover:shadow-lg transition-all cursor-pointer group">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="text-sm font-bold text-slate-200 group-hover:text-blue-400 transition-colors">{lead.companyName}</h4>
                          
                          {/* Inline Kanban Status Changer */}
                          <select 
                            value={lead.status}
                            onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                            className="bg-transparent text-slate-600 hover:text-slate-300 text-[10px] uppercase font-bold outline-none cursor-pointer appearance-none"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <option value="NEW_LEAD" className="bg-slate-900 text-slate-300">Move: New</option>
                            <option value="DISCOVERY_CALL" className="bg-slate-900 text-slate-300">Move: Discovery</option>
                            <option value="PROPOSAL_SENT" className="bg-slate-900 text-slate-300">Move: Proposal</option>
                            <option value="NEGOTIATION" className="bg-slate-900 text-slate-300">Move: Negotiation</option>
                            <option value="CLOSED_WON" className="bg-slate-900 text-emerald-400">Move: Won</option>
                          </select>
                        </div>
                        
                        <p className="text-xs text-slate-400 mb-4">{lead.contactPerson}</p>
                        
                        <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-4">
                          <span className="text-emerald-400 font-bold">GHS {(Number(lead.estimatedValue) || 0).toLocaleString()}</span>
                          <div className="flex items-center gap-1"><Calendar size={12} /> {new Date(lead.createdAt).toLocaleDateString()}</div>
                        </div>

                        <div className="flex items-center gap-2 border-t border-slate-800 pt-3">
                          <button className="flex-1 flex items-center justify-center gap-2 py-1.5 bg-slate-900 hover:bg-slate-800 rounded border border-slate-800 text-xs text-slate-400 hover:text-white transition-colors">
                            <Phone size={12} /> Call
                          </button>
                          <button className="flex-1 flex items-center justify-center gap-2 py-1.5 bg-slate-900 hover:bg-slate-800 rounded border border-slate-800 text-xs text-slate-400 hover:text-white transition-colors">
                            <Mail size={12} /> Email
                          </button>
                        </div>
                      </div>
                    ))}
                    {columnLeads.length === 0 && (
                      <div className="h-24 border-2 border-dashed border-slate-800/50 rounded-xl flex items-center justify-center text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                        Drop Lead Here
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* LEGACY LIST VIEW */
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl overflow-visible backdrop-blur-sm min-h-[400px] animate-in fade-in duration-300">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-400">
                <thead className="bg-slate-950/50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-800/80">
                  <tr>
                    <th className="px-6 py-4">Client / Company</th>
                    <th className="px-6 py-4">Contact Info</th>
                    <th className="px-6 py-4">Value</th>
                    <th className="px-6 py-4">Pipeline Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {filteredLeads.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                        No leads in the pipeline. Click "New Lead" to acquire targets.
                      </td>
                    </tr>
                  ) : filteredLeads.map((lead) => (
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
                         <span className="text-emerald-400 font-bold text-xs">GHS {(Number(lead.estimatedValue) || 0).toLocaleString()}</span>
                      </td>

                      <td className="px-6 py-4">
                        <select 
                          value={lead.status}
                          onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                          className={`text-xs font-mono font-bold px-3 py-1.5 rounded-md border appearance-none cursor-pointer outline-none transition-colors ${getStatusColor(lead.status)}`}
                        >
                          <option value="NEW_LEAD" className="bg-slate-900 text-slate-300">NEW LEAD</option>
                          <option value="CONTACTED" className="bg-slate-900 text-slate-300">CONTACTED</option>
                          <option value="DISCOVERY_CALL" className="bg-slate-900 text-slate-300">DISCOVERY</option>
                          <option value="DEMO_SCHEDULED" className="bg-slate-900 text-slate-300">DEMO SCHEDULED</option>
                          <option value="PROPOSAL_SENT" className="bg-slate-900 text-slate-300">PROPOSAL SENT</option>
                          <option value="NEGOTIATION" className="bg-slate-900 text-slate-300">NEGOTIATION</option>
                          <option value="CLOSED_WON" className="bg-slate-900 text-slate-300">CLOSED WON</option>
                          <option value="REJECTED" className="bg-slate-900 text-slate-300">REJECTED</option>
                        </select>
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
        )}
        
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
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1 flex justify-between">
                  <span>Estimated Deal Value</span>
                  <span className="text-emerald-500 font-bold">GHS</span>
                </label>
                <input required type="number" min="0" value={newLead.estimatedValue || ''} onChange={e => setNewLead({...newLead, estimatedValue: Number(e.target.value)})} className="w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-emerald-400 font-bold focus:border-emerald-500 outline-none" />
              </div>
              
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm rounded-md transition-colors">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-md flex justify-center items-center transition-colors">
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