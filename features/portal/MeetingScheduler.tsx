import { useState, useEffect, useCallback } from 'react';
import { Calendar, Video, Plus, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Project, Meeting } from '../../types';
import { apiClient } from '../../services/apiClient';
import { formatPortalDate, formatPortalTime, getPortalErrorMessage } from './portalHelpers';

interface MeetingSchedulerProps {
  project: Project | null;
}

const emptyForm = { purpose: 'Progress Review', date: '', time: '', notes: '' };

export default function MeetingScheduler({ project }: MeetingSchedulerProps) {
  const [meetingForm, setMeetingForm] = useState(emptyForm);
  const [meetings, setMeetings] = useState<Meeting[]>(project?.meetings || []);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    setMeetings(project?.meetings || []);
  }, [project]);

  const loadMeetings = useCallback(async () => {
    setIsLoadingList(true);
    setListError(null);
    try {
      const data = await apiClient('/client/meetings');
      if (Array.isArray(data?.meetings)) {
        setMeetings(data.meetings);
      }
    } catch (err) {
      setListError(getPortalErrorMessage(err, 'Could not load your meetings.'));
    } finally {
      setIsLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  const handleScheduleMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    if (!meetingForm.purpose || !meetingForm.date || !meetingForm.time) {
      setFormError('Please choose a purpose, date and time.');
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await apiClient('/client/meetings', {
        method: 'POST',
        data: {
          purpose: meetingForm.purpose,
          date: meetingForm.date,
          time: meetingForm.time,
          notes: meetingForm.notes.trim() || undefined,
        },
      });
      const created: Meeting | undefined = data?.meeting;
      if (created) {
        setMeetings(prev => {
          const next = prev.some(m => m.id === created.id) ? prev : [...prev, created];
          return [...next].sort((a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime());
        });
      } else {
        await loadMeetings();
      }
      setMeetingForm(emptyForm);
      setSuccessMessage('Meeting requested. Your team will confirm the schedule.');
    } catch (err) {
      setFormError(getPortalErrorMessage(err, 'Could not request the meeting. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'COMPLETED':
      case 'APPROVED':
        return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'REQUESTED':
      case 'PENDING':
        return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'CANCELLED':
        return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      default:
        return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[500px] animate-in fade-in duration-500">
      {/* Left Column: Meeting Form */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
        <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
          <Calendar size={20} className="text-blue-500" /> Schedule a Meeting
        </h3>
        <p className="text-sm text-slate-400 mb-6 border-b border-slate-800/50 pb-4">
          Request a direct consultation with your assigned Executive Technical Director or Engineering Squad.
        </p>

        <form onSubmit={handleScheduleMeeting} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Meeting Purpose</label>
            <select
              value={meetingForm.purpose}
              onChange={e => setMeetingForm({ ...meetingForm, purpose: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors cursor-pointer"
            >
              <option value="Progress Review">Progress Review</option>
              <option value="Design Feedback">Design Feedback Session</option>
              <option value="Technical Consultation">Technical Consultation</option>
              <option value="Deployment Planning">Deployment Planning</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Preferred Date</label>
              <input
                required
                type="date"
                value={meetingForm.date}
                onChange={e => setMeetingForm({ ...meetingForm, date: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Preferred Time</label>
              <input
                required
                type="time"
                value={meetingForm.time}
                onChange={e => setMeetingForm({ ...meetingForm, time: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors [color-scheme:dark]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Additional Notes (Optional)</label>
            <textarea
              rows={2}
              value={meetingForm.notes}
              onChange={e => setMeetingForm({ ...meetingForm, notes: e.target.value })}
              placeholder="What specific topics would you like to cover?"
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
            {isSubmitting ? 'Requesting...' : 'Request Meeting'}
          </button>
        </form>
      </div>

      {/* Right Column: Meeting History */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
        <h3 className="text-lg font-bold text-white mb-6">Upcoming &amp; Past Sessions</h3>

        {isLoadingList && meetings.length === 0 ? (
          <div className="flex items-center justify-center h-[300px]">
            <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : listError && meetings.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[300px] text-center border-2 border-dashed border-rose-900/50 rounded-xl px-6">
            <AlertCircle size={32} className="text-rose-500/70 mb-3" />
            <p className="text-slate-300 font-medium text-sm">{listError}</p>
            <button
              onClick={loadMeetings}
              className="mt-4 px-4 py-2 text-xs font-bold text-blue-400 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/20 rounded-lg transition-colors"
            >
              Try again
            </button>
          </div>
        ) : meetings.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[300px] text-center border-2 border-dashed border-slate-800 rounded-xl">
            <Video size={32} className="text-slate-600 mb-3 opacity-50" />
            <p className="text-slate-400 font-medium text-sm">No meetings scheduled yet.</p>
            <p className="text-slate-500 text-xs mt-1">Use the form to request your first session.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {listError && (
              <div className="flex items-start gap-2 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <span>{listError} Showing the meetings from your project.</span>
              </div>
            )}
            {meetings.map((m) => (
              <div key={m.id} className="bg-slate-950 border border-slate-800/50 p-4 rounded-xl flex justify-between items-start gap-3 hover:border-blue-500/30 transition-colors">
                <div>
                  <h4 className="text-sm font-bold text-white mb-1">{m.purpose}</h4>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Calendar size={12} className="text-blue-400" />
                    {formatPortalDate(m.scheduledFor)}
                    {formatPortalTime(m.scheduledFor) && ` at ${formatPortalTime(m.scheduledFor)}`}
                  </div>
                  {m.notes && <p className="text-xs text-slate-500 mt-2 whitespace-pre-wrap">{m.notes}</p>}
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider shrink-0 ${getStatusColor(m.status)}`}>
                  {m.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
