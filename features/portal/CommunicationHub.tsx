import { useState, useRef, useEffect } from 'react';
import { Hash, FileEdit, Bug, CreditCard, Activity, CheckCircle2, CheckCheck, Paperclip, Send } from 'lucide-react';
import { Project, User, Message } from '../../types';

interface CommunicationHubProps {
  project: Project | null;
  user: User | null;
}

export default function CommunicationHub({ project, user }: CommunicationHubProps) {
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  const [activeChannel, setActiveChannel] = useState('GENERAL');
  const [chatInput, setChatInput] = useState('');
  const [isSendingMsg, setIsSendingMsg] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [chatHistory, setChatHistory] = useState<Message[]>([]);

  useEffect(() => {
    if (project?.messages) {
      setChatHistory(project.messages as Message[]);
    }
  }, [project]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, activeChannel]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !user) return;
    setIsSendingMsg(true);
    
    const newMessage: Message = {
      id: Date.now().toString(), type: 'CLIENT', sender: user.fullName, content: chatInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), status: 'SENT'
    };
    
    setChatHistory(prev => [...prev, newMessage]);
    setChatInput('');

    // Simulated Backend Response
    setTimeout(() => { 
      setIsSendingMsg(false); 
      setChatHistory(prev => prev.map(m => m.id === newMessage.id ? { ...m, status: 'DELIVERED' } : m));
      setIsTyping(true);
      
      setTimeout(() => {
        setChatHistory(prev => prev.map(m => m.id === newMessage.id ? { ...m, status: 'SEEN' } : m));
        setIsTyping(false);
        setChatHistory(prev => [...prev, {
          id: Date.now().toString(), type: 'TEAM', sender: 'Support', role: 'System Engine',
          content: 'Message received and logged securely.', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), status: 'SEEN'
        }]);
      }, 1500);
    }, 600);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[650px] animate-in fade-in duration-500">
      {/* Left Column: Channels */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 flex flex-col gap-6">
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 px-2">Workspaces</h3>
          <div className="space-y-1">
            {[
              { id: 'GENERAL', icon: Hash, label: 'General Discussion' },
              { id: 'CHANGES', icon: FileEdit, label: 'Change Requests' },
              { id: 'BUGS', icon: Bug, label: 'Bug Reports' },
              { id: 'BILLING', icon: CreditCard, label: 'Billing Inquiries' },
            ].map(c => (
              <button key={c.id} onClick={() => setActiveChannel(c.id)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeChannel === c.id ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}>
                <c.icon size={16} /> {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="lg:col-span-3 bg-slate-900/40 border border-slate-800/80 rounded-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800/60 bg-slate-950/80 flex justify-between items-center backdrop-blur-md">
          <div className="flex items-center gap-3">
            <Hash size={20} className="text-blue-500" />
            <h2 className="text-lg font-bold text-white capitalize">{activeChannel.toLowerCase()} Channel</h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {chatHistory.map((msg) => (
            <div key={msg.id} className={`flex ${msg.type === 'SYSTEM' ? 'justify-center' : msg.type === 'CLIENT' ? 'justify-end' : 'justify-start'}`}>
              
              {msg.type === 'SYSTEM' && (
                <div className="bg-slate-800/50 border border-slate-700/50 px-4 py-1.5 rounded-full flex items-center gap-2">
                  <Activity size={12} className="text-blue-400" />
                  <span className="text-xs font-medium text-slate-400">{msg.content}</span>
                </div>
              )}

              {msg.type === 'TEAM' && (
                <div className="flex gap-3 max-w-[80%]">
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white text-xs shrink-0">{msg.sender?.charAt(0)}</div>
                  <div className="space-y-1">
                    <div className="flex items-baseline gap-2">
                      <span className="font-bold text-sm text-slate-200">{msg.sender}</span>
                      <span className="text-[10px] text-blue-400 uppercase">{msg.role}</span>
                      <span className="text-[10px] text-slate-500">{msg.timestamp}</span>
                    </div>
                    <div className="bg-slate-800/50 border border-slate-700/50 p-3.5 rounded-2xl rounded-tl-none text-sm text-slate-200">{msg.content}</div>
                  </div>
                </div>
              )}

              {msg.type === 'CLIENT' && (
                <div className="flex gap-3 max-w-[80%] flex-row-reverse">
                  <div className="space-y-1 flex flex-col items-end">
                    <div className="flex items-baseline gap-2 flex-row-reverse">
                      <span className="font-bold text-sm text-white">{msg.sender}</span>
                      <span className="text-[10px] text-slate-500">{msg.timestamp}</span>
                    </div>
                    <div className="bg-blue-600 border border-blue-500 p-3.5 rounded-2xl rounded-tr-none text-sm text-white shadow-lg">{msg.content}</div>
                    <div className="flex items-center gap-1 mt-1 text-[10px]">
                      {msg.status === 'SENT' && <CheckCircle2 size={10} className="text-slate-500" />}
                      {msg.status === 'DELIVERED' && <CheckCheck size={10} className="text-slate-400" />}
                      {msg.status === 'SEEN' && <><CheckCheck size={10} className="text-blue-400" /><span className="text-blue-400 font-medium">Seen by Team</span></>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
          
          {isTyping && (
            <div className="flex gap-3 max-w-[80%] items-center">
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white text-xs shrink-0">N</div>
              <div className="bg-slate-800/50 border border-slate-700/50 px-4 py-3 rounded-2xl rounded-tl-none flex gap-1">
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
              <span className="text-[10px] text-slate-500 ml-2">Team is typing...</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="p-4 bg-slate-950 border-t border-slate-800/60">
          <form onSubmit={handleSendMessage} className="relative flex items-end gap-3">
            <button type="button" className="p-3 text-slate-400 hover:text-blue-400 bg-slate-900 rounded-xl border border-slate-800 transition-colors">
              <Paperclip size={18} />
            </button>
            <textarea 
              value={chatInput} onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(e); } }}
              placeholder="Type your message..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3.5 text-sm text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
              style={{ minHeight: '52px', maxHeight: '120px' }}
            />
            <button type="submit" disabled={!chatInput.trim() || isSendingMsg} className="p-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg disabled:opacity-50">
              {isSendingMsg ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Send size={18} />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}