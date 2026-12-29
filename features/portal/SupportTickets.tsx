import { useState, useEffect, useCallback } from 'react';
import { LifeBuoy, Plus, AlertCircle, CheckCircle2, Clock, MessageSquare } from 'lucide-react';
import { Project, SupportTicket, TicketPriority, TicketStatus } from '../../types';
import { apiClient } from '../../services/apiClient';
import { formatPortalDateTime, getPortalErrorMessage } from './portalHelpers';

interface SupportTicketsProps {
  project: Project | null;
}

const emptyForm = { subject: '', description: '', priority: 'NORMAL' as TicketPriority };

export default function SupportTickets({ project }: SupportTicketsProps) {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await apiClient('/client/tickets');
      setTickets(Array.isArray(data?.tickets) ? data.tickets : []);
    } catch (err) {
      setLoadError(getPortalErrorMessage(err, 'Could not load your support tickets.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    if (!form.subject.trim() || !form.description.trim()) {
      setFormError('Please enter a subject and a description.');
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await apiClient('/client/tickets', {
        method: 'POST',
        data: {
          subject: form.subject.trim(),
          description: form.description.trim(),
          priority: form.priority,
        },
      });
      const created: SupportTicket | undefined = data?.ticket;
      if (created) {
        setTickets(prev => (prev.some(t => t.id === created.id) ? prev : [created, ...prev]));
      } else {
        await loadTickets();
      }
      setForm(emptyForm);
      setSuccessMessage('Support ticket submitted. Your team will reply soon.');
    } catch (err) {
      setFormError(getPortalErrorMessage(err, 'Could not submit your ticket. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status: TicketStatus | string) => {
    switch (status) {
      case 'OPEN':
        return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      case 'IN_PROGRESS':
        return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 'WAITING_FOR_CLIENT':
        return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'RESOLVED':
        return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      default:
        return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      case 'HIGH':
        return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'NORMAL':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[500px] animate-in fade-in duration-500">
      {/* Left Column: New Ticket Form */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
        <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
          <LifeBuoy size={20} className="text-blue-500" /> Contact Support
        </h3>
        <p className="text-sm text-slate-400 mb-6 border-b border-slate-800/50 pb-4">
          Describe an issue or ask a question. Your team will reply on this ticket.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Subject</label>
            <input
              required
              type="text"
              value={form.subject}
              onChange={e => setForm({ ...form, subject: e.target.value })}
              placeholder="Short summary of the issue"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Priority</label>
            <select
              value={form.priority}
              onChange={e => setForm({ ...form, priority: e.target.value as TicketPriority })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors cursor-pointer"
            >
              <option value="LOW">Low</option>
              <option value="NORMAL">Normal</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Description</label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Tell us what happened and what you need."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors resize-none"
            />
          </div>

          {formError && (
            <div className="flex items-start gap-2 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}
          {successMessage && (
            <div className="flex items-start gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
              <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-[0_0_15px_rgba(59,130,246,0.2)] flex items-center justify-center gap-2 transition-colors mt-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Plus size={16} />
            )}
            {isSubmitting ? 'Submitting...' : 'Submit Ticket'}
          </button>
        </form>
      </div>

      {/* Right Column: Ticket List */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
        <h3 className="text-lg font-bold text-white mb-6">Your Tickets</h3>

        {isLoading ? (
          <div className="flex items-center justify-center h-[300px]">
            <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center justify-center h-[300px] text-center border-2 border-dashed border-rose-900/50 rounded-xl px-6">
            <AlertCircle size={32} className="text-rose-500/70 mb-3" />
            <p className="text-slate-300 font-medium text-sm">{loadError}</p>
            <button
              type="button"
              onClick={loadTickets}
              className="mt-4 px-4 py-2 text-xs font-bold text-blue-400 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/20 rounded-lg transition-colors"
            >
              Try again
            </button>
          </div>
        ) : tickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[300px] text-center border-2 border-dashed border-slate-800 rounded-xl">
            <MessageSquare size={32} className="text-slate-600 mb-3 opacity-50" />
            <p className="text-slate-400 font-medium text-sm">No support tickets yet.</p>
            <p className="text-slate-500 text-xs mt-1">Use the form to open your first ticket.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tickets.map(ticket => (
              <div key={ticket.id} className="bg-slate-950 border border-slate-800/50 p-4 rounded-xl hover:border-blue-500/30 transition-colors">
                <div className="flex justify-between items-start gap-3 mb-2">
                  <div>
                    <h4 className="text-sm font-bold text-white">{ticket.subject}</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {[ticket.project?.title || project?.title, formatPortalDateTime(ticket.createdAt)].filter(Boolean).join(' • ')}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getStatusColor(ticket.status)}`}>
                      {ticket.status?.replace(/_/g, ' ')}
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                  </div>
                </div>

                {ticket.description && (
                  <p className="text-xs text-slate-300 whitespace-pre-wrap mb-3">{ticket.description}</p>
                )}

                {ticket.messages && ticket.messages.length > 0 && (
                  <div className="space-y-2 border-t border-slate-800/60 pt-3">
                    {ticket.messages.map(msg => (
                      <div key={msg.id} className="bg-slate-900/60 border border-slate-800/60 rounded-lg p-3">
                        <div className="flex items-center gap-2 text-[10px] mb-1">
                          <span className="font-bold text-slate-200">{msg.sender?.fullName || 'Team'}</span>
                          {msg.sender?.role && <span className="text-blue-400 uppercase">{msg.sender.role.replace(/_/g, ' ')}</span>}
                          <span className="text-slate-500 ml-auto flex items-center gap-1">
                            <Clock size={10} /> {formatPortalDateTime(msg.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
