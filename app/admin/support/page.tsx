"use client";

import { useState, useEffect, useCallback } from 'react';
import { 
  LifeBuoy, Search, Filter, MessageSquare, AlertCircle, 
  CheckCircle2, Clock, Paperclip, Send, User, Building2, 
  ShieldAlert, Lock
} from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../../services/apiClient';

type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'WAITING_FOR_CLIENT' | 'RESOLVED';

interface TicketMessageView {
  id: string;
  kind: 'CLIENT' | 'TEAM' | 'INTERNAL';
  sender: string;
  content: string;
  time: string;
}

interface TicketView {
  id: string;
  subject: string;
  description: string;
  client: string;
  project: string;
  assignedTo: string;
  status: TicketStatus;
  priority: string;
  time: string;
  messages: TicketMessageView[];
}

const STATUS_OPTIONS: TicketStatus[] = ['OPEN', 'IN_PROGRESS', 'WAITING_FOR_CLIENT', 'RESOLVED'];

const formatDateTime = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const mapMessage = (msg: any): TicketMessageView => ({
  id: msg.id || `${Date.now()}-${Math.random()}`,
  kind: msg.type === 'INTERNAL' ? 'INTERNAL' : (msg.sender?.role === 'CLIENT' ? 'CLIENT' : 'TEAM'),
  sender: msg.sender?.fullName || 'Unknown',
  content: msg.content || '',
  time: formatDateTime(msg.createdAt)
});

const mapTicket = (raw: any): TicketView => {
  const rawMessages = Array.isArray(raw.messages) ? raw.messages : [];
  const messages: TicketMessageView[] = rawMessages.map(mapMessage);
  if (messages.length === 0 && raw.description) {
    messages.push({
      id: `${raw.id}-description`,
      kind: 'CLIENT',
      sender: raw.client?.fullName || 'Client',
      content: raw.description,
      time: formatDateTime(raw.createdAt)
    });
  }
  const teamReply = [...rawMessages].reverse().find((m: any) => m.type !== 'INTERNAL' && m.sender?.role !== 'CLIENT');
  return {
    id: raw.id,
    subject: raw.subject || 'Untitled ticket',
    description: raw.description || '',
    client: raw.client?.fullName || 'Unknown client',
    project: raw.project?.title || 'No project',
    assignedTo: teamReply?.sender?.fullName || 'Unassigned',
    status: (raw.status || 'OPEN') as TicketStatus,
    priority: raw.priority || 'NORMAL',
    time: formatDateTime(raw.createdAt),
    messages
  };
};

export default function SupportCenter() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [replyInput, setReplyInput] = useState('');
  const [replyType, setReplyType] = useState<'PUBLIC' | 'INTERNAL'>('PUBLIC');
  const [isLoading, setIsLoading] = useState(true);
  const [tickets, setTickets] = useState<TicketView[]>([]);

  const loadTickets = useCallback(async () => {
    try {
      const data = await apiClient('/support/tickets');
      const mapped: TicketView[] = (data?.tickets || []).map(mapTicket);
      setTickets(mapped);
      setActiveTicketId(prev => (prev && mapped.some(t => t.id === prev) ? prev : mapped[0]?.id || null));
    } catch (error: any) {
      toast.error("Could not load tickets", { description: error.message || "Please try again." });
      setTickets([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const activeTicket = tickets.find(t => t.id === activeTicketId);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      case 'HIGH': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'NORMAL': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'LOW': return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'OPEN': return <AlertCircle size={14} className="text-rose-500" />;
      case 'IN_PROGRESS': return <Clock size={14} className="text-blue-500" />;
      case 'WAITING_FOR_CLIENT': return <MessageSquare size={14} className="text-amber-500" />;
      case 'RESOLVED': return <CheckCircle2 size={14} className="text-emerald-500" />;
      default: return <Clock size={14} className="text-slate-500" />;
    }
  };

  const handleStatusChange = async (ticketId: string, newStatus: TicketStatus) => {
    const previousStatus = tickets.find(t => t.id === ticketId)?.status;
    setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: newStatus } : t));
    try {
      await apiClient(`/support/tickets/${ticketId}`, {
        method: 'PATCH',
        data: { status: newStatus }
      });
      toast.success("Ticket status updated");
    } catch (error: any) {
      if (previousStatus) {
        setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: previousStatus } : t));
      }
      toast.error("Status update failed", { description: error.message || "Status reverted." });
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyInput.trim() || !activeTicket) return;

    const content = replyInput.trim();
    const tempId = `temp-${Date.now()}`;
    const optimisticMessage: TicketMessageView = {
      id: tempId,
      kind: replyType === 'INTERNAL' ? 'INTERNAL' : 'TEAM',
      sender: 'You',
      content,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setTickets(prev => prev.map(t =>
      t.id === activeTicket.id
        ? { ...t, messages: [...t.messages, optimisticMessage] }
        : t
    ));
    setReplyInput('');

    try {
      const data = await apiClient(`/support/tickets/${activeTicket.id}/messages`, {
        method: 'POST',
        data: { content, type: replyType }
      });
      const saved = data?.message ? mapMessage(data.message) : optimisticMessage;
      setTickets(prev => prev.map(t =>
        t.id === activeTicket.id
          ? { ...t, messages: t.messages.map(m => m.id === tempId ? saved : m) }
          : t
      ));
      toast.success(replyType === 'INTERNAL' ? "Internal Note Secured" : "Message Sent to Client");
    } catch (error: any) {
      setTickets(prev => prev.map(t =>
        t.id === activeTicket.id
          ? { ...t, messages: t.messages.filter(m => m.id !== tempId) }
          : t
      ));
      setReplyInput(content);
      toast.error("Message Failed", { description: error.message || "Could not deliver to server." });
    }
  };

  if (isLoading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
    </div>
  );

  const query = searchQuery.toLowerCase();
  const filteredTickets = tickets.filter(t =>
    t.subject.toLowerCase().includes(query) ||
    t.client.toLowerCase().includes(query)
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-4 sm:p-6 lg:p-8 relative overflow-hidden flex flex-col">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-screen-2xl mx-auto w-full relative z-10 flex flex-col lg:h-[calc(100vh-4rem)]">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 border-b border-slate-800/60 pb-6 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex flex-wrap items-center gap-3">
              <LifeBuoy className="text-blue-500" size={28} />
              Support Operations
            </h1>
            <p className="text-slate-400 mt-2 text-sm">
              Triage client requests, manage engineering assignments, and track issue resolution.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative w-full sm:w-auto">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search tickets..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white focus:border-blue-500 outline-none w-full sm:w-64 transition-colors"
              />
            </div>
            <button aria-label="Filter tickets" className="p-2.5 self-end sm:self-auto bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors">
              <Filter size={18} />
            </button>
          </div>
        </div>

        {/* SUPPORT INTERFACE (SPLIT LAYOUT) */}
        <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
          
          {/* TICKET LIST (LEFT PANE) */}
          <div className="w-full lg:w-1/3 max-h-80 lg:max-h-none flex flex-col bg-slate-900/40 border border-slate-800/80 rounded-2xl overflow-hidden backdrop-blur-sm">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/50 shrink-0">
              <h3 className="text-sm font-bold text-white">Active Queue</h3>
              <span className="text-xs font-bold text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">{filteredTickets.length}</span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2 space-y-2 no-scrollbar">
              {filteredTickets.length === 0 && (
                <p className="p-4 text-sm text-slate-500">No support tickets found.</p>
              )}
              {filteredTickets.map(ticket => (
                <div 
                  key={ticket.id}
                  onClick={() => setActiveTicketId(ticket.id)}
                  className={`p-4 rounded-xl cursor-pointer transition-all border ${
                    activeTicketId === ticket.id 
                      ? 'bg-blue-600/10 border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.1)]' 
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-mono text-slate-500">{ticket.id.toUpperCase()}</span>
                    <span className="text-[10px] text-slate-500">{ticket.time}</span>
                  </div>
                  <h4 className={`text-sm font-bold mb-2 ${activeTicketId === ticket.id ? 'text-blue-400' : 'text-slate-200'}`}>
                    {ticket.subject}
                  </h4>
                  <div className="flex items-center gap-2 mb-3 text-xs text-slate-400">
                    <Building2 size={12} /> <span className="truncate">{ticket.client}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {getStatusIcon(ticket.status)}
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{ticket.status.replace(/_/g, ' ')}</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* TICKET DETAILS & CHAT (RIGHT PANE) */}
          {activeTicket ? (
            <div className="w-full lg:w-2/3 flex flex-col bg-slate-900/40 border border-slate-800/80 rounded-2xl overflow-hidden backdrop-blur-sm">
              
              {/* Ticket Header */}
              <div className="p-4 sm:p-6 border-b border-slate-800 bg-slate-950/80 flex flex-col sm:flex-row sm:justify-between items-start gap-3 shrink-0">
                <div className="min-w-0">
                  <h2 className="text-xl font-bold text-white mb-2 break-words">{activeTicket.subject}</h2>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-400">
                    <span className="flex items-center gap-1"><Building2 size={14} className="text-slate-500"/> {activeTicket.client}</span>
                    <span className="flex items-center gap-1"><LifeBuoy size={14} className="text-slate-500"/> {activeTicket.project}</span>
                    <span className="flex items-center gap-1"><User size={14} className="text-slate-500"/> {activeTicket.assignedTo}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <select 
                    value={activeTicket.status}
                    onChange={(e) => handleStatusChange(activeTicket.id, e.target.value as TicketStatus)}
                    className="bg-slate-900 border border-slate-700 text-white text-xs font-bold rounded-lg px-3 py-2 cursor-pointer outline-none"
                    aria-label="Ticket status"
                  >
                    {STATUS_OPTIONS.map(status => (
                      <option key={status} value={status} className="bg-slate-900 text-white">{status.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Chat Feed */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
                {activeTicket.messages.length === 0 && (
                  <p className="text-sm text-slate-500">No messages on this ticket yet.</p>
                )}
                {activeTicket.messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.kind === 'CLIENT' ? 'justify-start' : 'justify-end'}`}>
                    
                    {msg.kind === 'INTERNAL' && (
                      <div className="flex gap-3 max-w-[90%] sm:max-w-[80%] flex-row-reverse">
                        <div className="space-y-1 flex flex-col items-end">
                          <div className="flex items-baseline gap-2 flex-row-reverse flex-wrap">
                            <span className="font-bold text-sm text-rose-400 flex items-center gap-1"><Lock size={12}/> Internal Note</span>
                            <span className="text-[10px] text-slate-500">{msg.sender} • {msg.time}</span>
                          </div>
                          <div className="bg-rose-500/10 border border-rose-500/20 p-3.5 rounded-2xl rounded-tr-none text-sm text-rose-200 shadow-lg whitespace-pre-wrap break-words">
                            {msg.content}
                          </div>
                        </div>
                      </div>
                    )}

                    {msg.kind === 'TEAM' && (
                      <div className="flex gap-3 max-w-[90%] sm:max-w-[80%] flex-row-reverse">
                        <div className="space-y-1 flex flex-col items-end">
                          <div className="flex items-baseline gap-2 flex-row-reverse flex-wrap">
                            <span className="font-bold text-sm text-white">{msg.sender}</span>
                            <span className="text-[10px] text-slate-500">{msg.time}</span>
                          </div>
                          <div className="bg-blue-600 border border-blue-500 p-3.5 rounded-2xl rounded-tr-none text-sm text-white shadow-lg whitespace-pre-wrap break-words">
                            {msg.content}
                          </div>
                        </div>
                      </div>
                    )}

                    {msg.kind === 'CLIENT' && (
                      <div className="flex gap-3 max-w-[90%] sm:max-w-[80%]">
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white text-xs shrink-0">
                          {msg.sender.charAt(0).toUpperCase()}
                        </div>
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <span className="font-bold text-sm text-slate-200">{msg.sender}</span>
                            <span className="text-[10px] text-blue-400 uppercase">Client</span>
                            <span className="text-[10px] text-slate-500">{msg.time}</span>
                          </div>
                          <div className="bg-slate-800/50 border border-slate-700/50 p-3.5 rounded-2xl rounded-tl-none text-sm text-slate-200 whitespace-pre-wrap break-words">
                            {msg.content}
                          </div>
                        </div>
                      </div>
                    )}

                  </div>
                ))}
              </div>

              {/* Reply Engine */}
              <div className="p-4 bg-slate-950 border-t border-slate-800/60 shrink-0">
                <form onSubmit={handleSendReply} className="flex flex-col gap-3">
                  
                  {/* Public vs Internal Toggle */}
                  <div className="flex flex-wrap gap-2">
                    <button 
                      type="button"
                      onClick={() => setReplyType('PUBLIC')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${replyType === 'PUBLIC' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'}`}
                    >
                      Public Reply
                    </button>
                    <button 
                      type="button"
                      onClick={() => setReplyType('INTERNAL')}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${replyType === 'INTERNAL' ? 'bg-rose-600 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'}`}
                    >
                      <Lock size={12} /> Internal Note
                    </button>
                  </div>

                  <div className="relative flex items-end gap-3">
                    <button type="button" className="p-3 text-slate-400 hover:text-blue-400 bg-slate-900 rounded-xl border border-slate-800 transition-colors">
                      <Paperclip size={18} />
                    </button>
                    <textarea 
                      value={replyInput} 
                      onChange={(e) => setReplyInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendReply(e); } }}
                      placeholder={replyType === 'PUBLIC' ? "Type a reply to the client..." : "Type an invisible note for the team..."}
                      className={`w-full min-w-0 flex-1 bg-slate-900 border rounded-xl px-4 py-3 text-sm text-white outline-none resize-none min-h-[52px] max-h-[120px] transition-colors ${replyType === 'PUBLIC' ? 'border-slate-700 focus:border-blue-500' : 'border-rose-900/50 focus:border-rose-500 bg-rose-950/10'}`}
                    />
                    <button 
                      type="submit" 
                      disabled={!replyInput.trim()} 
                      className={`p-3.5 text-white rounded-xl shadow-lg disabled:opacity-50 transition-colors ${replyType === 'PUBLIC' ? 'bg-blue-600 hover:bg-blue-500' : 'bg-rose-600 hover:bg-rose-500'}`}
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            <div className="w-full lg:w-2/3 min-h-[240px] flex flex-col items-center justify-center bg-slate-900/40 border border-slate-800/80 rounded-2xl text-slate-500 px-6 text-center">
              <LifeBuoy size={48} className="mb-4 opacity-20" />
              <p className="text-sm font-medium">Select a ticket to view operations history.</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
