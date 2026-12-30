"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, FolderGit2, MessageSquare, Send } from 'lucide-react';
import { apiClient } from '../../../services/apiClient';
import { getRoleLabel } from '../../../lib/roles';
import { useAdminProjectSelection } from '../../../hooks/useAdminProjectSelection';
import ProjectPicker from '../../../components/admin/ProjectPicker';

const MAX_MESSAGE_LENGTH = 4000;

interface ProjectMessage {
  id: string;
  content: string;
  createdAt?: string;
  sender?: {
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

function AdminMessagesContent() {
  const {
    projects,
    selectedProject,
    selectedProjectId,
    selectProject,
    isLoadingProjects,
    projectsError,
    reloadProjects,
  } = useAdminProjectSelection();

  const [messages, setMessages] = useState<ProjectMessage[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const loadMessages = useCallback(async (projectId: string, isCancelled?: () => boolean) => {
    setIsLoadingMessages(true);
    setMessagesError(null);
    try {
      const data = await apiClient(`/projects/${projectId}/messages`);
      if (isCancelled?.()) return;
      setMessages(Array.isArray(data?.messages) ? data.messages : []);
    } catch (error: any) {
      if (isCancelled?.()) return;
      setMessagesError(error?.message || 'Could not load messages. Please try again.');
      setMessages([]);
    } finally {
      if (!isCancelled?.()) setIsLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedProjectId) {
      setMessages([]);
      setMessagesError(null);
      setIsLoadingMessages(false);
      return;
    }
    let cancelled = false;
    setMessageInput('');
    setSendError(null);
    loadMessages(selectedProjectId, () => cancelled);
    return () => {
      cancelled = true;
    };
  }, [selectedProjectId, loadMessages]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const content = messageInput.trim();
    if (!content || isSending || !selectedProjectId) return;
    if (content.length > MAX_MESSAGE_LENGTH) {
      setSendError(`Messages cannot be longer than ${MAX_MESSAGE_LENGTH} characters.`);
      return;
    }

    const projectId = selectedProjectId;
    setIsSending(true);
    setSendError(null);
    try {
      const data = await apiClient(`/projects/${projectId}/messages`, {
        method: 'POST',
        data: { content },
      });
      const saved: ProjectMessage | undefined = data?.message;
      if (saved) {
        setMessages(prev => (prev.some(m => m.id === saved.id) ? prev : [...prev, saved]));
      } else {
        const refreshed = await apiClient(`/projects/${projectId}/messages`);
        setMessages(Array.isArray(refreshed?.messages) ? refreshed.messages : []);
      }
      setMessageInput('');
    } catch (error: any) {
      setSendError(error?.message || 'Could not send the message. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const isThreadLoading = isLoadingProjects || (!!selectedProjectId && isLoadingMessages);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-4 sm:p-6 lg:p-8 relative overflow-hidden flex flex-col">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-screen-2xl mx-auto w-full relative z-10 flex flex-col flex-1 min-h-0">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 border-b border-slate-800/60 pb-6 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex flex-wrap items-center gap-3">
              <MessageSquare className="text-blue-500" size={28} />
              Client Messages
            </h1>
            <p className="text-slate-400 mt-2 text-sm">
              Read client project conversations and reply in the same thread the client sees in the portal.
            </p>
          </div>

          <ProjectPicker
            projects={projects}
            selectedProjectId={selectedProjectId}
            onSelect={selectProject}
            isLoading={isLoadingProjects}
            disabled={isSending}
          />
        </div>

        {/* PROJECTS ERROR */}
        {!isLoadingProjects && projectsError && (
          <div className="flex items-start justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300 mb-6">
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

        {/* CONTENT */}
        {isLoadingProjects ? (
          <div className="flex h-[50vh] items-center justify-center">
            <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : !projectsError && projects.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center min-h-[320px] text-center border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/20 px-6">
            <FolderGit2 size={40} className="text-slate-600 mb-4 opacity-70" />
            <p className="text-slate-300 font-medium text-sm">No client projects yet.</p>
            <p className="text-slate-500 text-xs mt-1">
              Client messages appear here once a project exists.
            </p>
          </div>
        ) : !projectsError && selectedProject ? (
          <div className="flex-1 flex flex-col bg-slate-900/40 border border-slate-800/80 rounded-2xl overflow-hidden backdrop-blur-sm min-h-[420px] lg:max-h-[calc(100vh-13rem)]">
            {/* Thread Header */}
            <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/80 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 shrink-0">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-white break-words">{selectedProject.title}</h2>
                <p className="text-xs text-slate-400 mt-1 break-words">
                  {selectedProject.lead?.companyName || 'Client project'} • Shared conversation thread
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 self-start sm:self-auto shrink-0">
                {messages.length} {messages.length === 1 ? 'message' : 'messages'}
              </span>
            </div>

            {/* Chat Feed */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
              {isThreadLoading ? (
                <div className="flex h-full min-h-[220px] items-center justify-center">
                  <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                </div>
              ) : messagesError ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[220px] text-center border-2 border-dashed border-rose-900/50 rounded-xl px-6">
                  <AlertCircle size={32} className="text-rose-500/70 mb-3" />
                  <p className="text-slate-300 font-medium text-sm">{messagesError}</p>
                  <button
                    type="button"
                    onClick={() => selectedProjectId && loadMessages(selectedProjectId)}
                    className="mt-4 px-4 py-2 text-xs font-bold text-blue-400 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/20 rounded-lg transition-colors"
                  >
                    Try again
                  </button>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[220px] text-center">
                  <MessageSquare size={40} className="text-slate-700 mb-3" />
                  <p className="text-sm text-slate-400 font-medium">No messages yet.</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Send a message below to start the conversation with this client.
                  </p>
                </div>
              ) : (
                messages.map(msg => {
                  const isClient = msg.sender?.role === 'CLIENT';
                  const senderName = msg.sender?.fullName || 'Unknown';
                  const roleLabel = getRoleLabel(msg.sender?.role || 'UNKNOWN');
                  const time = formatDateTime(msg.createdAt);

                  return (
                    <div key={msg.id} className={`flex ${isClient ? 'justify-start' : 'justify-end'}`}>
                      {isClient ? (
                        <div className="flex gap-3 max-w-[88%] sm:max-w-[80%]">
                          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white text-xs shrink-0">
                            {senderName.charAt(0).toUpperCase()}
                          </div>
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-baseline gap-2 flex-wrap">
                              <span className="font-bold text-sm text-slate-200">{senderName}</span>
                              <span className="text-[10px] text-blue-400 uppercase">{roleLabel}</span>
                              <span className="text-[10px] text-slate-500">{time}</span>
                            </div>
                            <div className="bg-slate-800/50 border border-slate-700/50 p-3.5 rounded-2xl rounded-tl-none text-sm text-slate-200 whitespace-pre-wrap break-words">
                              {msg.content}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-3 max-w-[88%] sm:max-w-[80%] flex-row-reverse">
                          <div className="space-y-1 flex flex-col items-end min-w-0">
                            <div className="flex items-baseline gap-2 flex-row-reverse flex-wrap">
                              <span className="font-bold text-sm text-white">{senderName}</span>
                              <span className="text-[10px] text-blue-400 uppercase">{roleLabel}</span>
                              <span className="text-[10px] text-slate-500">{time}</span>
                            </div>
                            <div className="bg-blue-600 border border-blue-500 p-3.5 rounded-2xl rounded-tr-none text-sm text-white shadow-lg whitespace-pre-wrap break-words">
                              {msg.content}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Reply Box */}
            <div className="p-4 bg-slate-950 border-t border-slate-800/60 shrink-0">
              {sendError && (
                <div className="mb-3 flex items-start gap-2 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
                  <AlertCircle size={14} className="mt-0.5 shrink-0" />
                  <span>{sendError}</span>
                </div>
              )}
              <form onSubmit={handleSend} className="flex items-end gap-3">
                <textarea
                  value={messageInput}
                  onChange={e => setMessageInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend(e);
                    }
                  }}
                  maxLength={MAX_MESSAGE_LENGTH}
                  placeholder="Type a reply to the client..."
                  disabled={isSending || isThreadLoading || !!messagesError}
                  className="w-full min-w-0 flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none min-h-[52px] max-h-[120px] disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={
                    !messageInput.trim() ||
                    isSending ||
                    isThreadLoading ||
                    !!messagesError ||
                    !selectedProjectId
                  }
                  className="flex items-center gap-2 px-4 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg disabled:opacity-50 transition-colors shrink-0"
                >
                  {isSending ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Send size={18} />
                  )}
                  <span className="text-sm font-semibold">Send</span>
                </button>
              </form>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function AdminMessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[50vh] items-center justify-center">
          <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        </div>
      }
    >
      <AdminMessagesContent />
    </Suspense>
  );
}
