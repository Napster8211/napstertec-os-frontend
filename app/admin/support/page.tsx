"use client";

import { useEffect, useState } from 'react';
import { ShieldAlert, AlertCircle, Clock, CheckCircle2, MessageSquare, Building2, User, MoreVertical } from 'lucide-react';
import { toast } from 'sonner';

export default function SupportMatrix() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTickets = async () => {
    const token = localStorage.getItem('os_token');
    if (!token) return;

    try {
      const res = await fetch('https://napstertec-os-backend.onrender.com/api/tickets', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setTickets(data.tickets);
      } else {
        toast.error("Telemetry Error", { description: "Failed to sync support matrix." });
      }
    } catch (error) {
      toast.error("Network Error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleStatusChange = async (id: string, newStatus: string) => {
    const token = localStorage.getItem('os_token');
    
    // Optimistic UI update
    setTickets(tickets.map(t => t.id === id ? { ...t, status: newStatus } : t));

    try {
      const res = await fetch(`https://napstertec-os-backend.onrender.com/api/tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (!res.ok) {
        toast.error("Sync Failed", { description: "Reverting ticket status." });
        fetchTickets();
      } else {
        toast.success(newStatus === 'RESOLVED' ? "Ticket Resolved" : "Status Updated", { 
          description: newStatus === 'RESOLVED' ? "Client issue has been closed out." : "Engineering squad notified."
        });
      }
    } catch (error) {
      fetchTickets();
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case 'NORMAL': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 'LOW': return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'OPEN': return <AlertCircle size={14} className="text-amber-500" />;
      case 'IN_PROGRESS': return <Clock size={14} className="text-blue-500" />;
      case 'RESOLVED': return <CheckCircle2 size={14} className="text-emerald-500" />;
      default: return <MessageSquare size={14} className="text-slate-500" />;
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
            <ShieldAlert className="text-blue-500" size={32} />
            Support Matrix
          </h1>
          <p className="text-slate-400 mt-2 text-sm max-w-2xl">
            Triage client issues, assign engineering resources, and resolve technical bugs.
          </p>
        </div>
      </div>

      {/* Ticket Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {tickets.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500 bg-slate-900/40 border border-slate-800/80 rounded-xl">
            No active support tickets. All systems are operating normally.
          </div>
        ) : tickets.map((ticket) => (
          <div key={ticket.id} className={`bg-slate-900/40 border rounded-xl p-6 backdrop-blur-sm flex flex-col relative transition-all ${ticket.status === 'RESOLVED' ? 'border-slate-800/50 opacity-60' : 'border-slate-800/80 hover:border-blue-500/30'}`}>
            
            <div className="flex justify-between items-start mb-4">
              <div className="pr-8">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${getPriorityColor(ticket.priority)}`}>
                    {ticket.priority} PRIORITY
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    {new Date(ticket.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className={`text-lg font-bold tracking-tight ${ticket.status === 'RESOLVED' ? 'text-slate-400 line-through decoration-slate-600' : 'text-white'}`}>
                  {ticket.subject}
                </h3>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800/50 rounded-lg p-4 mb-6 flex-grow">
              <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                {ticket.description}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-800/50">
              
              <div className="flex flex-col gap-1">
                <span className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                  <User size={12} className="text-slate-500" /> {ticket.client?.fullName}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-blue-400 font-medium">
                  <Building2 size={12} className="text-blue-500/50" /> {ticket.project?.title}
                </span>
              </div>

              <div className="flex items-center gap-3">
                {getStatusIcon(ticket.status)}
                <select 
                  value={ticket.status}
                  onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-md border appearance-none cursor-pointer outline-none transition-colors 
                    ${ticket.status === 'OPEN' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 
                      ticket.status === 'IN_PROGRESS' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : 
                      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'}`}
                >
                  <option value="OPEN" className="bg-slate-900 text-amber-500">OPEN ISSUE</option>
                  <option value="IN_PROGRESS" className="bg-slate-900 text-blue-500">IN PROGRESS</option>
                  <option value="RESOLVED" className="bg-slate-900 text-emerald-500">RESOLVED</option>
                </select>
              </div>

            </div>
          </div>
        ))}
      </div>

    </div>
  );
}