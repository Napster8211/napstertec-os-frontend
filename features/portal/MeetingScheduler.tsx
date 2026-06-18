import { useState } from 'react';
import { toast } from 'sonner';
import { Calendar, Video, Plus } from 'lucide-react';
import { Project } from '../../types';

interface MeetingSchedulerProps {
  project: Project | null;
}

export default function MeetingScheduler({ project }: MeetingSchedulerProps) {
  // Isolate form state to prevent global re-renders
  const [meetingForm, setMeetingForm] = useState({ 
    purpose: 'Progress Review', 
    date: '', 
    time: '', 
    description: '' 
  });

  const handleScheduleMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Future API Hook: POST /api/client/meetings
    toast.success("Meeting Requested", { 
      description: "Your assigned team has been notified to confirm the schedule." 
    });
    
    // Reset form after submission
    setMeetingForm({ purpose: 'Progress Review', date: '', time: '', description: '' });
  };

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'COMPLETED': case 'APPROVED': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'PENDING': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'CANCELLED': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[500px] animate-in fade-in duration-500">
      
      {/* Left Column: Meeting Form */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
        <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
          <Calendar size={20} className="text-blue-500"/> Schedule a Meeting
        </h3>
        <p className="text-sm text-slate-400 mb-6 border-b border-slate-800/50 pb-4">
          Request a direct consultation with your assigned Executive Technical Director or Engineering Squad.
        </p>
        
        <form onSubmit={handleScheduleMeeting} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Meeting Purpose</label>
            <select 
              value={meetingForm.purpose} 
              onChange={e => setMeetingForm({...meetingForm, purpose: e.target.value})} 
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
                onChange={e => setMeetingForm({...meetingForm, date: e.target.value})} 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors [color-scheme:dark]" 
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Preferred Time</label>
              <input 
                required 
                type="time" 
                value={meetingForm.time} 
                onChange={e => setMeetingForm({...meetingForm, time: e.target.value})} 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors [color-scheme:dark]" 
              />
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Additional Notes (Optional)</label>
            <textarea 
              rows={2} 
              value={meetingForm.description} 
              onChange={e => setMeetingForm({...meetingForm, description: e.target.value})} 
              placeholder="What specific topics would you like to cover?" 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors resize-none" 
            />
          </div>
          
          <button 
            type="submit" 
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-[0_0_15px_rgba(59,130,246,0.2)] flex items-center justify-center gap-2 transition-colors mt-2"
          >
            <Plus size={16} /> Request Meeting
          </button>
        </form>
      </div>
      
      {/* Right Column: Meeting History */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
        <h3 className="text-lg font-bold text-white mb-6">Upcoming & Past Sessions</h3>
        
        {project?.meetings?.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[300px] text-center border-2 border-dashed border-slate-800 rounded-xl">
            <Video size={32} className="text-slate-600 mb-3 opacity-50" />
            <p className="text-slate-400 font-medium text-sm">No meetings scheduled.</p>
            <p className="text-slate-500 text-xs mt-1">Use the form to request your first session.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {project?.meetings?.map((m: any, i: number) => (
              <div key={i} className="bg-slate-950 border border-slate-800/50 p-4 rounded-xl flex justify-between items-start hover:border-blue-500/30 transition-colors">
                <div>
                  <h4 className="text-sm font-bold text-white mb-1">{m.purpose}</h4>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Calendar size={12} className="text-blue-400" /> {m.date} at {m.time}
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${getStatusColor(m.status)}`}>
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