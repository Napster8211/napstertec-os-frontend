"use client";

import { Suspense, useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CalendarClock,
  Check,
  CheckCircle2,
  FolderGit2,
  User,
  X,
} from 'lucide-react';
import { apiClient } from '../../../services/apiClient';
import { getRoleLabel } from '../../../lib/roles';
import { useAdminProjectSelection } from '../../../hooks/useAdminProjectSelection';
import ProjectPicker from '../../../components/admin/ProjectPicker';

type MeetingStatus = 'REQUESTED' | 'APPROVED' | 'CANCELLED' | 'COMPLETED';
type MeetingAction = 'APPROVED' | 'CANCELLED' | 'COMPLETED';

interface AdminMeeting {
  id: string;
  purpose: string;
  notes?: string | null;
  scheduledFor: string;
  status: string;
  createdAt?: string;
  requestedBy?: {
    id?: string;
    fullName?: string;
    role?: string;
  };
}

const formatDateTime = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getStatusColor = (status: string) => {
  switch (status?.toUpperCase()) {
    case 'APPROVED':
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    case 'COMPLETED':
      return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    case 'REQUESTED':
    case 'PENDING':
      return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    case 'CANCELLED':
      return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    default:
      return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  }
};

function AdminMeetingsContent() {
  const {
    projects,
    selectedProject,
    selectedProjectId,
    selectProject,
    isLoadingProjects,
    projectsError,
    reloadProjects,
  } = useAdminProjectSelection();

  const [meetings, setMeetings] = useState<AdminMeeting[]>([]);
  const [isLoadingMeetings, setIsLoadingMeetings] = useState(false);
  const [meetingsError, setMeetingsError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingMeetingId, setPendingMeetingId] = useState<string | null>(null);

  const loadMeetings = useCallback(async (projectId: string, isCancelled?: () => boolean) => {
    setIsLoadingMeetings(true);
    setMeetingsError(null);
    try {
      const data = await apiClient(`/projects/${projectId}/meetings`);
      if (isCancelled?.()) return;
      setMeetings(Array.isArray(data?.meetings) ? data.meetings : []);
    } catch (error: any) {
      if (isCancelled?.()) return;
      setMeetingsError(error?.message || 'Could not load meeting requests. Please try again.');
      setMeetings([]);
    } finally {
      if (!isCancelled?.()) setIsLoadingMeetings(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedProjectId) {
      setMeetings([]);
      setMeetingsError(null);
      setActionError(null);
      setIsLoadingMeetings(false);
      return;
    }
    let cancelled = false;
    setActionError(null);
    setPendingMeetingId(null);
    loadMeetings(selectedProjectId, () => cancelled);
    return () => {
      cancelled = true;
    };
  }, [selectedProjectId, loadMeetings]);

  const handleStatusChange = async (meetingId: string, status: MeetingAction) => {
    if (pendingMeetingId) return;
    setPendingMeetingId(meetingId);
    setActionError(null);
    try {
      const data = await apiClient(`/meetings/${meetingId}`, {
        method: 'PATCH',
        data: { status },
      });
      const updated: AdminMeeting | undefined = data?.meeting;
      setMeetings(prev =>
        prev.map(m =>
          m.id === meetingId
            ? { ...m, ...(updated || {}), status: updated?.status || status }
            : m
        )
      );
    } catch (error: any) {
      setActionError(error?.message || 'Could not update the meeting. Please try again.');
    } finally {
      setPendingMeetingId(null);
    }
  };

  const isContentLoading = isLoadingProjects || (!!selectedProjectId && isLoadingMeetings);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-screen-2xl mx-auto w-full relative z-10 space-y-6">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/60 pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex flex-wrap items-center gap-3">
              <CalendarClock className="text-blue-500" size={28} />
              Meeting Requests
            </h1>
            <p className="text-slate-400 mt-2 text-sm">
              Review client meeting requests and approve, decline, or complete them.
            </p>
          </div>

          <ProjectPicker
            projects={projects}
            selectedProjectId={selectedProjectId}
            onSelect={selectProject}
            isLoading={isLoadingProjects}
            disabled={!!pendingMeetingId}
          />
        </div>

        {/* PROJECTS ERROR */}
        {!isLoadingProjects && projectsError && (
          <div className="flex items-start justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            <div className="flex items-start gap-2">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{projectsError}</span>
            </div>
            <button
              type="button"
              onClick={reloadProjects}
              className="shrink-0 px-3 py-1 text-xs font-bold text-rose-200 bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/30 rounded-lg transition-colors"
            >
              Try again
            </button>
          </div>
        )}

        {/* ACTION ERROR */}
        {actionError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {/* CONTENT */}
        {isContentLoading ? (
          <div className="flex h-[50vh] items-center justify-center">
            <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : !projectsError && projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[320px] text-center border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/20 px-6">
            <FolderGit2 size={40} className="text-slate-600 mb-4 opacity-70" />
            <p className="text-slate-300 font-medium text-sm">No client projects yet.</p>
            <p className="text-slate-500 text-xs mt-1">
              Meeting requests appear here once a project exists.
            </p>
          </div>
        ) : !projectsError && selectedProject ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-white break-words">{selectedProject.title}</h2>
                <p className="text-xs text-slate-400 mt-1">
                  {selectedProject.lead?.companyName || 'Client project'}
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                {meetings.length} {meetings.length === 1 ? 'meeting' : 'meetings'}
              </span>
            </div>

            {meetingsError ? (
              <div className="flex flex-col items-center justify-center min-h-[240px] text-center border-2 border-dashed border-rose-900/50 rounded-2xl px-6">
                <AlertCircle size={32} className="text-rose-500/70 mb-3" />
                <p className="text-slate-300 font-medium text-sm">{meetingsError}</p>
                <button
                  type="button"
                  onClick={() => selectedProjectId && loadMeetings(selectedProjectId)}
                  className="mt-4 px-4 py-2 text-xs font-bold text-blue-400 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/20 rounded-lg transition-colors"
                >
                  Try again
                </button>
              </div>
            ) : meetings.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[240px] text-center border-2 border-dashed border-slate-800 rounded-2xl px-6">
                <CalendarClock size={40} className="text-slate-700 mb-3" />
                <p className="text-sm text-slate-400 font-medium">No meeting requests yet.</p>
                <p className="text-xs text-slate-500 mt-1">
                  Requests from this client portal will show up here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {meetings.map(meeting => {
                  const status = (meeting.status || '').toUpperCase();
                  const requesterName = meeting.requestedBy?.fullName || 'Unknown';
                  const requesterRole = getRoleLabel(meeting.requestedBy?.role || 'UNKNOWN');
                  const scheduled = formatDateTime(meeting.scheduledFor);
                  const isPending = pendingMeetingId === meeting.id;
                  const isBusy = !!pendingMeetingId;

                  return (
                    <div
                      key={meeting.id}
                      className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 sm:p-6 backdrop-blur-sm hover:border-blue-500/30 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-white">{meeting.purpose || 'Meeting request'}</h3>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-xs text-slate-400">
                            <span className="flex items-center gap-1.5">
                              <User size={13} className="text-slate-500" />
                              <span className="text-slate-300 font-medium">{requesterName}</span>
                              <span className="text-blue-400 uppercase text-[10px]">{requesterRole}</span>
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Calendar size={13} className="text-blue-400" />
                              {scheduled || 'No date set'}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-1 rounded border uppercase tracking-wider shrink-0 self-start ${getStatusColor(status)}`}
                        >
                          {status || 'UNKNOWN'}
                        </span>
                      </div>

                      {meeting.notes && (
                        <p className="mt-4 text-sm text-slate-300 bg-slate-950/60 border border-slate-800/60 rounded-xl px-4 py-3 whitespace-pre-wrap break-words">
                          {meeting.notes}
                        </p>
                      )}

                      {(status === 'REQUESTED' || status === 'APPROVED') && (
                        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-800/60 pt-4">
                          {status === 'REQUESTED' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(meeting.id, 'APPROVED')}
                                disabled={isBusy}
                                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg transition-colors disabled:opacity-50"
                              >
                                {isPending ? (
                                  <div className="w-3.5 h-3.5 border-2 border-emerald-300/30 border-t-emerald-300 rounded-full animate-spin" />
                                ) : (
                                  <Check size={14} />
                                )}
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(meeting.id, 'CANCELLED')}
                                disabled={isBusy}
                                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-lg transition-colors disabled:opacity-50"
                              >
                                {isPending ? (
                                  <div className="w-3.5 h-3.5 border-2 border-rose-300/30 border-t-rose-300 rounded-full animate-spin" />
                                ) : (
                                  <X size={14} />
                                )}
                                Decline
                              </button>
                            </>
                          )}
                          {status === 'APPROVED' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(meeting.id, 'COMPLETED')}
                              disabled={isBusy}
                              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 rounded-lg transition-colors disabled:opacity-50"
                            >
                              {isPending ? (
                                <div className="w-3.5 h-3.5 border-2 border-blue-300/30 border-t-blue-300 rounded-full animate-spin" />
                              ) : (
                                <CheckCircle2 size={14} />
                              )}
                              Mark completed
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}

export default function AdminMeetingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[50vh] items-center justify-center">
          <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        </div>
      }
    >
      <AdminMeetingsContent />
    </Suspense>
  );
}
