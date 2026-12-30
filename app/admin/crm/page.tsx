"use client";

import { useEffect, useState } from 'react';
import { 
  Briefcase, Plus, MoreVertical, Building2, User, Phone, Mail, 
  Calendar, X, Network, Search, Filter, DollarSign, LayoutList, KanbanSquare, Trash2 
} from 'lucide-react';
import { toast } from 'sonner';
import { LeadStage } from '../../../types'; 
import { apiClient } from '../../../services/apiClient'; // Injecting the Universal Interceptor

const parseInquiry = (meetingNotes = '') => {
  const [projectType, ...messageParts] = String(meetingNotes || '').split('\n\n');
  return {
    projectType: projectType || 'Not specified',
    message: messageParts.join('\n\n') || 'No project details provided.'
  };
};

// Empty optional fields become null, never the literal strings "null" or "undefined".
const cleanOptional = (value: FormDataEntryValue | null): string | null => {
  const text = String(value ?? '').trim();
  if (!text || text.toLowerCase() === 'null' || text.toLowerCase() === 'undefined') return null;
  return text;
};

type KanbanColumn = { id: string; title: string; color: string; statuses: LeadStage[] };

// Every LeadStage the backend accepts is mapped to exactly one column.
const KANBAN_COLUMNS: KanbanColumn[] = [
  { id: 'NEW_LEAD', title: 'New Leads', color: 'border-blue-500', statuses: ['NEW_LEAD', 'CONTACTED'] },
  { id: 'DISCOVERY_CALL', title: 'Discovery', color: 'border-amber-500', statuses: ['DISCOVERY_CALL', 'DEMO_SCHEDULED'] },
  { id: 'PROPOSAL_SENT', title: 'Proposal Sent', color: 'border-purple-500', statuses: ['PROPOSAL_SENT'] },
  { id: 'NEGOTIATION', title: 'Negotiation', color: 'border-orange-500', statuses: ['NEGOTIATION'] },
  { id: 'CLOSED_WON', title: 'Closed Won', color: 'border-emerald-500', statuses: ['CLOSED_WON'] },
  { id: 'REJECTED', title: 'Rejected / Lost', color: 'border-rose-500', statuses: ['REJECTED'] },
];

const KNOWN_LEAD_STATUSES = new Set<string>(KANBAN_COLUMNS.flatMap(column => column.statuses));

// Leads with an unknown or empty status (for example from an older form) are shown as New Leads, never hidden.
const getLeadBucket = (lead: any): string => {
  const status = String(lead?.status || '').trim().toUpperCase();
  return KNOWN_LEAD_STATUSES.has(status) ? status : 'NEW_LEAD';
};

const formatLeadDate = (value: any) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
};

export default function CRMDashboard() {
  const [leads, setLeads] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'LIST' | 'KANBAN'>('KANBAN');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newLead, setNewLead] = useState({ companyName: '', contactPerson: '', email: '', phone: '', estimatedValue: 0 });
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [isSavingDetails, setIsSavingDetails] = useState(false);

  const fetchLeads = async () => {
    try {
      // WIRING UPGRADE: A single clean call. Token and JSON parsing are handled automatically.
      const data = await apiClient('/leads');
      setLeads(data.leads || []);
    } catch (error: any) {
      toast.error("Network Error", { description: error.message || "Failed to connect to the CRM pipeline." });
      setLeads([]);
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

    try {
      const created = await apiClient('/leads', {
        method: 'POST',
        data: {
          companyName: newLead.companyName.trim(),
          contactPerson: newLead.contactPerson.trim(),
          email: newLead.email.trim(),
          phone: newLead.phone.trim(),
          estimatedValue: Number(newLead.estimatedValue) || 0,
          status: 'NEW_LEAD'
        }
      });
      
      toast.success("Lead Acquired", { description: `${newLead.companyName} added to pipeline.` });
      setIsModalOpen(false);
      setNewLead({ companyName: '', contactPerson: '', email: '', phone: '', estimatedValue: 0 });
      await fetchLeads();
      // Make sure the new lead is visible right away even if the list request is behind.
      const createdLead = created?.lead ?? created;
      if (createdLead?.id) {
        setLeads(prev => (prev.some(lead => lead.id === createdLead.id) ? prev : [
          {
            companyName: newLead.companyName.trim(),
            contactPerson: newLead.contactPerson.trim(),
            email: newLead.email.trim(),
            phone: newLead.phone.trim(),
            estimatedValue: Number(newLead.estimatedValue) || 0,
            status: 'NEW_LEAD',
            source: 'MANUAL',
            createdAt: new Date().toISOString(),
            ...createdLead,
          },
          ...prev,
        ]));
      }
    } catch (error: any) {
      toast.error("System Error", { description: error.message || "Failed to add lead." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    const previous = leads;
    const previousStatus = leads.find(lead => lead.id === id)?.status;
    // Optimistic UI update for instantaneous feedback
    setLeads(leads.map(lead => lead.id === id ? { ...lead, status: newStatus } : lead));

    try {
      await apiClient(`/leads/${id}`, {
        method: 'PATCH',
        data: { status: newStatus }
      });
      
      toast.success("Pipeline Updated");
      
      if (newStatus === 'CLOSED_WON') {
          toast.success("Deal Won!", { description: "Lead is ready to be converted to an Active Client."});
      }
    } catch (error: any) {
      setLeads(previous.map(lead => lead.id === id ? { ...lead, status: previousStatus || lead.status } : lead));
      toast.error("Sync Failed", { description: error.message || "Could not move lead. Status reverted." });
    }
  };

  const handleDeleteLead = async (lead: any) => {
    if (!window.confirm(`Delete lead "${lead.companyName}"? This cannot be undone.`)) return;
    try {
      await apiClient(`/leads/${lead.id}`, { method: 'DELETE' });
      setLeads(prev => prev.filter(l => l.id !== lead.id));
      if (selectedLead?.id === lead.id) setSelectedLead(null);
      toast.success("Lead Deleted", { description: `${lead.companyName} was removed from the pipeline.` });
    } catch (error: any) {
      toast.error("Delete Failed", { description: error.message || "Could not delete lead." });
    }
  };

  const handleSaveDetails = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedLead) return;

    const form = new FormData(e.currentTarget);
    const projectType = cleanOptional(form.get('projectType')) || 'Not specified';
    const message = cleanOptional(form.get('message')) || '';
    const preferredContact = cleanOptional(form.get('preferredContact')) || 'Email';
    const budgetRange = cleanOptional(form.get('budgetRange')) || 'Not sure yet';
    const timeline = cleanOptional(form.get('timeline')) || 'Exploring options';
    const nextFollowUp = cleanOptional(form.get('nextFollowUp'));
    const estimatedValue = Number(form.get('estimatedValue')) || 0;
    const meetingNotes = `${projectType}\n\n${message}`;
    setIsSavingDetails(true);

    try {
      const data = await apiClient(`/leads/${selectedLead.id}`, {
        method: 'PATCH',
        data: {
          meetingNotes,
          projectType,
          inquiryMessage: message,
          preferredContact,
          budgetRange,
          timeline,
          estimatedValue,
          nextFollowUp
        }
      });
      const updatedLead = data.lead || { ...selectedLead, meetingNotes, nextFollowUp, estimatedValue };
      setLeads(prev => prev.map(lead => lead.id === updatedLead.id ? { ...lead, ...updatedLead } : lead));
      setSelectedLead(updatedLead);
      toast.success('Lead details saved');
    } catch (error: any) {
      toast.error('Could not save details', { description: error.message || 'Please try again.' });
    } finally {
      setIsSavingDetails(false);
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

  const pipelineColumns = KANBAN_COLUMNS;
  const totalPipelineValue = leads.reduce((acc, lead) => acc + (Number(lead.estimatedValue) || 0), 0);
  const filteredLeads = leads.filter(l =>
    `${l.companyName || ''} ${l.contactPerson || ''} ${l.email || ''}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-screen-2xl mx-auto space-y-6 sm:space-y-8 relative z-10 flex flex-col lg:h-[calc(100vh-4rem)]">
        
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 border-b border-slate-800/60 pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex flex-wrap items-center gap-3">
              <Network className="text-blue-500" size={28} />
              CRM Pipeline
            </h1>
            <p className="text-slate-400 mt-2 text-sm">
              Manage prospects, estimate deal values, and track conversion stages.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-auto">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search leads..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:border-blue-500 outline-none w-full sm:w-64 transition-colors"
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
          <div className="flex flex-col gap-4 pb-4 sm:flex-1 sm:flex-row sm:items-start sm:gap-6 sm:overflow-x-auto animate-in fade-in duration-300">
            {pipelineColumns.map((column) => {
              const columnLeads = filteredLeads.filter(l => column.statuses.includes(getLeadBucket(l) as LeadStage));
              const columnValue = columnLeads.reduce((acc, lead) => acc + (Number(lead.estimatedValue) || 0), 0);

              return (
                <div key={column.id} className="flex w-full flex-col sm:h-full sm:w-80 sm:flex-shrink-0">
                  <div className={`bg-slate-900/80 border border-slate-800 rounded-t-xl p-3 border-t-2 ${column.color}`}>
                    <div className="flex justify-between items-center mb-1">
                      <h3 className="text-sm font-bold text-white">{column.title}</h3>
                      <span className="text-xs font-bold text-slate-500 bg-slate-950 px-2 py-0.5 rounded-full border border-slate-800">
                        {columnLeads.length}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 font-medium">GHS {columnValue.toLocaleString()}</p>
                  </div>

                  <div className="bg-slate-900/40 border-x border-b border-slate-800 rounded-b-xl flex-1 p-3 space-y-3 sm:overflow-y-auto">
                    {columnLeads.map((lead) => (
                      <div key={lead.id} onClick={() => setSelectedLead(lead)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setSelectedLead(lead)} className="bg-slate-950 border border-slate-800 rounded-xl p-4 hover:border-slate-700 hover:shadow-lg transition-all cursor-pointer group">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="text-sm font-bold text-slate-200 group-hover:text-blue-400 transition-colors break-words">{lead.companyName || 'Unnamed lead'}</h4>
                          
                          <select 
                            value={getLeadBucket(lead)}
                            onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                            aria-label={`Move ${lead.companyName || 'lead'} to another stage`}
                            className="bg-transparent text-slate-600 hover:text-slate-300 text-[10px] uppercase font-bold outline-none cursor-pointer appearance-none shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <option value="NEW_LEAD" className="bg-slate-900 text-slate-300">Move: New</option>
                            <option value="CONTACTED" className="bg-slate-900 text-slate-300">Move: Contacted</option>
                            <option value="DISCOVERY_CALL" className="bg-slate-900 text-slate-300">Move: Discovery</option>
                            <option value="DEMO_SCHEDULED" className="bg-slate-900 text-slate-300">Move: Demo</option>
                            <option value="PROPOSAL_SENT" className="bg-slate-900 text-slate-300">Move: Proposal</option>
                            <option value="NEGOTIATION" className="bg-slate-900 text-slate-300">Move: Negotiation</option>
                            <option value="CLOSED_WON" className="bg-slate-900 text-emerald-400">Move: Won</option>
                            <option value="REJECTED" className="bg-slate-900 text-rose-400">Move: Rejected</option>
                          </select>
                        </div>
                        
                        <p className="text-xs text-slate-400 mb-4 break-words">{lead.contactPerson || 'No contact person'}</p>
                        
                        <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500 mb-4">
                          <span className="text-emerald-400 font-bold">GHS {(Number(lead.estimatedValue) || 0).toLocaleString()}</span>
                          <div className="flex items-center gap-1"><Calendar size={12} /> {formatLeadDate(lead.createdAt)}</div>
                        </div>

                        <div className="flex items-center gap-2 border-t border-slate-800 pt-3">
                          {lead.phone ? (
                            <a href={`tel:${lead.phone}`} onClick={(e) => e.stopPropagation()} className="flex-1 flex items-center justify-center gap-2 py-1.5 bg-slate-900 hover:bg-slate-800 rounded border border-slate-800 text-xs text-slate-400 hover:text-white transition-colors">
                              <Phone size={12} /> Call
                            </a>
                          ) : (
                            <span aria-disabled="true" className="flex-1 flex items-center justify-center gap-2 py-1.5 bg-slate-900 rounded border border-slate-800 text-xs text-slate-500 opacity-50 cursor-not-allowed">
                              <Phone size={12} /> Call
                            </span>
                          )}
                          {lead.email ? (
                            <a href={`mailto:${lead.email}`} onClick={(e) => e.stopPropagation()} className="flex-1 flex items-center justify-center gap-2 py-1.5 bg-slate-900 hover:bg-slate-800 rounded border border-slate-800 text-xs text-slate-400 hover:text-white transition-colors">
                              <Mail size={12} /> Email
                            </a>
                          ) : (
                            <span aria-disabled="true" className="flex-1 flex items-center justify-center gap-2 py-1.5 bg-slate-900 rounded border border-slate-800 text-xs text-slate-500 opacity-50 cursor-not-allowed">
                              <Mail size={12} /> Email
                            </span>
                          )}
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
                          <span className="text-slate-200 font-bold flex items-center gap-2 break-words">
                            <Building2 size={14} className="text-slate-500 shrink-0" /> {lead.companyName || 'Unnamed lead'}
                          </span>
                          <span className="text-slate-400 mt-1 flex items-center gap-2 text-xs">
                            <User size={12} className="shrink-0" /> {lead.contactPerson || 'No contact person'}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1 text-xs">
                          <span className="flex items-center gap-2 hover:text-blue-400 transition-colors cursor-pointer break-all"><Mail size={12} className="shrink-0"/> {lead.email}</span>
                          {lead.phone && <span className="flex items-center gap-2 hover:text-blue-400 transition-colors cursor-pointer break-all"><Phone size={12} className="shrink-0"/> {lead.phone}</span>}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                         <span className="text-emerald-400 font-bold text-xs">GHS {(Number(lead.estimatedValue) || 0).toLocaleString()}</span>
                      </td>

                      <td className="px-6 py-4">
                        <select 
                          value={getLeadBucket(lead)}
                          onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                          aria-label={`Lead status for ${lead.companyName || 'lead'}`}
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
                        <button onClick={() => setSelectedLead(lead)} className="p-2 text-slate-500 hover:text-white transition-colors rounded-lg hover:bg-slate-800" title="Open lead">
                          <MoreVertical size={16} />
                        </button>
                        <button onClick={() => handleDeleteLead(lead)} className="p-2 text-slate-500 hover:text-rose-400 transition-colors rounded-lg hover:bg-slate-800" title="Delete lead" aria-label={`Delete ${lead.companyName}`}>
                          <Trash2 size={16} />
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

      {selectedLead && (() => {
        const legacyInquiry = parseInquiry(selectedLead.meetingNotes);
        const inquiry = {
          projectType: selectedLead.projectType || legacyInquiry.projectType,
          message: selectedLead.inquiryMessage || legacyInquiry.message
        };
        return (
          <div className="fixed inset-0 z-40 flex justify-end bg-black/60 backdrop-blur-sm" onClick={() => setSelectedLead(null)}>
            <section role="dialog" aria-modal="true" aria-labelledby="lead-detail-title" onClick={(e) => e.stopPropagation()} className="h-full w-full max-w-xl overflow-y-auto border-l border-slate-800 bg-[#020617] p-4 shadow-2xl sm:p-8">
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-6">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-widest text-blue-400">Lead dossier</p>
                  <h2 id="lead-detail-title" className="mt-2 text-2xl font-bold text-white break-words">{selectedLead.companyName || 'Unnamed lead'}</h2>
                  <p className="mt-1 text-sm text-slate-400 break-words">{selectedLead.contactPerson || 'No contact person'}</p>
                </div>
                <button type="button" onClick={() => setSelectedLead(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white" aria-label="Close lead details"><X size={20} /></button>
              </div>

              <div className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-300">Organization: {selectedLead.companyName || 'Not supplied'}</div>
                <a href={`mailto:${selectedLead.email}`} className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-sm text-blue-300 hover:border-blue-500/50">{selectedLead.email}</a>
                {selectedLead.phone ? <a href={`tel:${selectedLead.phone}`} className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-sm text-blue-300 hover:border-blue-500/50">{selectedLead.phone}</a> : <span className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-500">No phone supplied</span>}
                <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-300">Source: {(selectedLead.source || 'MANUAL').replaceAll('_', ' ')}</div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-300">Value: GHS {(Number(selectedLead.estimatedValue) || 0).toLocaleString()}</div>
              </div>

              <form onSubmit={handleSaveDetails} className="space-y-5">
                <div>
                  <label htmlFor="lead-project-type" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Area of interest</label>
                  <input id="lead-project-type" name="projectType" defaultValue={inquiry.projectType} className="w-full rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label htmlFor="lead-message" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Original inquiry / internal notes</label>
                  <textarea id="lead-message" name="message" defaultValue={inquiry.message} rows={7} className="w-full rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-sm leading-6 text-slate-200 outline-none focus:border-blue-500" />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="lead-preferred-contact" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Preferred contact</label>
                    <select id="lead-preferred-contact" name="preferredContact" defaultValue={selectedLead.preferredContact || 'Email'} className="w-full rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"><option>Email</option><option>Phone</option><option>WhatsApp</option><option>Any</option></select>
                  </div>
                  <div>
                    <label htmlFor="lead-budget" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Budget range</label>
                    <input id="lead-budget" name="budgetRange" defaultValue={selectedLead.budgetRange || 'Not sure yet'} className="w-full rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label htmlFor="lead-timeline" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Target timeline</label>
                    <input id="lead-timeline" name="timeline" defaultValue={selectedLead.timeline || 'Exploring options'} className="w-full rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-blue-500" />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="lead-follow-up" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Next follow-up</label>
                    <input id="lead-follow-up" name="nextFollowUp" type="datetime-local" defaultValue={selectedLead.nextFollowUp ? new Date(selectedLead.nextFollowUp).toISOString().slice(0, 16) : ''} className="w-full rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label htmlFor="lead-estimated-value" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Estimated value (GHS)</label>
                    <input id="lead-estimated-value" name="estimatedValue" type="number" min="0" step="any" defaultValue={Number(selectedLead.estimatedValue) || 0} className="w-full rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-sm font-bold text-emerald-400 outline-none focus:border-emerald-500" />
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Activity timeline</p>
                  <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4">
                    {(selectedLead.activities || []).length === 0 ? <p className="text-sm text-slate-500">No activity recorded yet.</p> : selectedLead.activities.map((activity: any) => <div key={activity.id} className="border-b border-slate-800 pb-3 last:border-0 last:pb-0"><p className="text-xs font-bold uppercase tracking-wider text-blue-300">{String(activity.type).replaceAll('_', ' ')}</p><p className="mt-1 text-sm text-slate-300">{activity.content}</p><p className="mt-1 text-xs text-slate-500">{new Date(activity.createdAt).toLocaleString()} · {activity.user?.fullName || 'System'}</p></div>)}
                  </div>
                </div>
                <div className="flex flex-col gap-3 border-t border-slate-800 pt-5 sm:flex-row">
                  <button type="button" onClick={() => handleDeleteLead(selectedLead)} className="flex items-center justify-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-bold text-rose-400 hover:bg-rose-500/20">
                    <Trash2 size={16} /> Delete
                  </button>
                  <button type="button" onClick={() => setSelectedLead(null)} className="flex-1 rounded-lg bg-slate-800 px-4 py-3 text-sm font-bold text-white hover:bg-slate-700">Close</button>
                  <button type="submit" disabled={isSavingDetails} className="flex-1 rounded-lg bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-500 disabled:opacity-60">{isSavingDetails ? 'Saving…' : 'Save follow-up'}</button>
                </div>
              </form>
            </section>
          </div>
        );
      })()}

      {/* --- ADD LEAD MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#020617] border border-slate-800 p-4 sm:p-6 rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95">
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
