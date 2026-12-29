import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, AlertCircle } from 'lucide-react';
import { Project, User, Message } from '../../types';
import { apiClient } from '../../services/apiClient';
import { formatPortalDateTime, getPortalErrorMessage } from './portalHelpers';

interface CommunicationHubProps {
  project: Project | null;
  user: User | null;
}

export default function CommunicationHub({ project, user }: CommunicationHubProps) {
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [chatInput, setChatInput] = useState('');
  const [isSendingMsg, setIsSendingMsg] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<Message[]>([]);

  useEffect(() => {
    setChatHistory(project?.messages || []);
  }, [project]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const isOwnMessage = (msg: Message) =>
    msg.sender?.role === 'CLIENT' || (!!user?.id && msg.sender?.id === user.id);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = chatInput.trim();
    if (!content || isSendingMsg) return;
    if (!project) {
      setSendError('No project is linked to this account yet.');
      return;
    }

    setIsSendingMsg(true);
    setSendError(null);

    try {
      const data = await apiClient('/client/messages', {
        method: 'POST',
        data: { content, projectId: project.id },
      });
      const sent: Message | undefined = data?.message;
      if (sent) {
        setChatHistory(prev => (prev.some(m => m.id === sent.id) ? prev : [...prev, sent]));
      }
      setChatInput('');
    } catch (err) {
      setSendError(getPortalErrorMessage(err, 'Could not send your message. Please try again.'));
    } finally {
      setIsSendingMsg(false);
    }
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl flex flex-col overflow-hidden h-[650px] animate-in fade-in duration-500">
      <div className="px-6 py-4 border-b border-slate-800/60 bg-slate-950/80 flex justify-between items-center backdrop-blur-md">
        <div className="flex items-center gap-3">
          <MessageSquare size={20} className="text-blue-500" />
          <div>
            <h2 className="text-lg font-bold text-white">Project Messages</h2>
            <p className="text-xs text-slate-400">{project?.title || 'Your project'}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {chatHistory.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <MessageSquare size={36} className="text-slate-700 mb-3" />
            <p className="text-sm text-slate-400 font-medium">No messages yet.</p>
            <p className="text-xs text-slate-500 mt-1">Send a message to start the conversation with your team.</p>
          </div>
        )}

        {chatHistory.map((msg) => {
          const own = isOwnMessage(msg);
          return (
            <div key={msg.id} className={`flex ${own ? 'justify-end' : 'justify-start'}`}>
              {own ? (
                <div className="flex gap-3 max-w-[80%] flex-row-reverse">
                  <div className="space-y-1 flex flex-col items-end">
                    <div className="flex items-baseline gap-2 flex-row-reverse">
                      <span className="font-bold text-sm text-white">{msg.sender?.fullName || user?.fullName || 'You'}</span>
                      <span className="text-[10px] text-blue-400 uppercase">{msg.sender?.role || 'CLIENT'}</span>
                      <span className="text-[10px] text-slate-500">{formatPortalDateTime(msg.createdAt)}</span>
                    </div>
                    <div className="bg-blue-600 border border-blue-500 p-3.5 rounded-2xl rounded-tr-none text-sm text-white shadow-lg whitespace-pre-wrap">
                      {msg.content}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex gap-3 max-w-[80%]">
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white text-xs shrink-0">
                    {msg.sender?.fullName?.charAt(0).toUpperCase() || 'T'}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-200">{msg.sender?.fullName || 'Team'}</span>
                      <span className="text-[10px] text-blue-400 uppercase">{msg.sender?.role?.replace(/_/g, ' ') || 'TEAM'}</span>
                      <span className="text-[10px] text-slate-500">{formatPortalDateTime(msg.createdAt)}</span>
                    </div>
                    <div className="bg-slate-800/50 border border-slate-700/50 p-3.5 rounded-2xl rounded-tl-none text-sm text-slate-200 whitespace-pre-wrap">
                      {msg.content}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 bg-slate-950 border-t border-slate-800/60">
        {sendError && (
          <div className="mb-3 flex items-start gap-2 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            <span>{sendError}</span>
          </div>
        )}
        <form onSubmit={handleSendMessage} className="flex items-end gap-3">
          <textarea
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(e);
              }
            }}
            placeholder="Type your message..."
            disabled={isSendingMsg}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3.5 text-sm text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none disabled:opacity-60"
            style={{ minHeight: '52px', maxHeight: '120px' }}
          />
          <button
            type="submit"
            disabled={!chatInput.trim() || isSendingMsg || !project}
            className="p-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg disabled:opacity-50"
            aria-label="Send message"
          >
            {isSendingMsg ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Send size={18} />}
          </button>
        </form>
      </div>
    </div>
  );
}
