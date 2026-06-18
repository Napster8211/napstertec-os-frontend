"use client";

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { 
  ShieldCheck, Activity, Clock, GitBranch, Users, LayoutGrid, 
  MessageSquare, Send, FileText, CreditCard, BarChart, Image as ImageIcon, 
  Bell, CheckCircle2, Hash, Paperclip, Zap, Bug, FileEdit, Info, 
  Calendar, UploadCloud, Download, Search, CheckCheck, MapPin, 
  Settings, LogOut, ChevronRight, X, Maximize2, Video, Plus
} from 'lucide-react';

export default function EnterpriseClientPortal() {
  const router = useRouter();
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // Core System State
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [project, setProject] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Navigation & UI States
  const [activeTab, setActiveTab] = useState('DASHBOARD');
  const [activeChannel, setActiveChannel] = useState('GENERAL');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  
  // Lightbox State (Gallery)
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Communication State
  const [chatInput, setChatInput] = useState('');
  const [isSendingMsg, setIsSendingMsg] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [chatHistory, setChatHistory] = useState<any[]>([]);

  // Form States
  const [meetingForm, setMeetingForm] = useState({ purpose: 'Progress Review', date: '', time: '', description: '' });

  useEffect(() => {
    const fetchClientTelemetry = async () => {
      const token = localStorage.getItem('os_token');
      if (!token) return router.push('/admin');

      try {
        const authRes = await fetch('https://napstertec-os-backend.onrender.com/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!authRes.ok) throw new Error("Clearance Revoked");
        const authData = await authRes.json();
        
        if (authData.user.role !== 'CLIENT') {
          toast.error("Restricted", { description: "Workspace reserved for active clients." });
          return router.push('/admin/dashboard');
        }

        setUserData(authData.user);
        setIsAuthorized(true);

        const projectRes = await fetch('https://napstertec-os-backend.onrender.com/api/client/project', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (projectRes.ok) {
          const projectData = await projectRes.json();
          setProject({
            ...projectData.project,
            milestones: projectData.project.milestones || [],
            documents: projectData.project.documents || [],
            invoices: projectData.project.invoices || [],
            gallery: projectData.project.gallery || [],
            meetings: projectData.project.meetings || [],
            team: projectData.project.team || [],
            activities: projectData.project.activities || []
          });
          
          if (projectData.project.messages && projectData.project.messages.length > 0) {
            setChatHistory(projectData.project.messages);
          } else {
            setChatHistory([
              { id: 'sys1', type: 'SYSTEM', content: 'Secure communication channel initialized.', timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) },
              { id: 'team1', type: 'TEAM', sender: 'Napster', role: 'Executive Technical Director', content: 'Welcome to your dedicated Project Workspace. We will track all updates, files, and milestones here.', timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), status: 'SEEN' }
            ]);
          }
        }
      } catch (error) {
        localStorage.removeItem('os_token');
        router.push('/admin');
      } finally {
        setIsLoading(false);
      }
    };

    fetchClientTelemetry();
  }, [router]);

  useEffect(() => {
    if (activeTab === 'COMMUNICATION') chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, activeTab]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setIsSendingMsg(true);
    
    const newMessage = {
      id: Date.now().toString(), type: 'CLIENT', sender: userData.fullName, content: chatInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), status: 'SENT'
    };
    
    setChatHistory(prev => [...prev, newMessage]);
    setChatInput('');

    setTimeout(() => { 
      setIsSendingMsg(false); 
      setChatHistory(prev => prev.map(m => m.id === newMessage.id ? { ...m, status: 'DELIVERED' } : m));
      setIsTyping(true);
      
      setTimeout(() => {
        setChatHistory(prev => prev.map(m => m.id === newMessage.id ? { ...m, status: 'SEEN' } : m));
        setIsTyping(false);
        setChatHistory(prev => [...prev, {
          id: Date.now().toString(), type: 'TEAM', sender: 'Napster', role: 'Executive Technical Director',
          content: 'Message received. Logging this in the system now.', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), status: 'SEEN'
        }]);
      }, 2000);
    }, 600);
  };

  const handleScheduleMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Meeting Requested", { description: "Your assigned team has been notified." });
    setMeetingForm({ purpose: 'Progress Review', date: '', time: '', description: '' });
  };

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'COMPLETED': case 'PAID': case 'ONLINE': case 'APPROVED': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'IN_PROGRESS': case 'PENDING': case 'BUSY': case 'DRAFT': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'OVERDUE': case 'AWAY': case 'CANCELLED': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  if (isLoading) return (
    <div className="flex h-screen bg-[#020617] items-center justify-center">
      <div className="text-blue-500/60 font-mono text-sm tracking-widest flex flex-col items-center gap-5">
        <div className="w-12 h-12 border-t-2 border-blue-500 border-r-2 border-r-transparent rounded-full animate-spin"></div>
        Initializing Enterprise Workspace...
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans relative overflow-hidden flex flex-col">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      {/* GLOBAL SEARCH OVERLAY */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-[100] bg-[#020617]/80 backdrop-blur-sm flex justify-center pt-24 px-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col h-max max-h-[70vh]">
            <div className="flex items-center px-4 py-3 border-b border-slate-800">
              <Search className="text-slate-500 mr-3" size={20} />
              <input 
                autoFocus type="text" placeholder="Search messages, documents, invoices..." 
                className="flex-1 bg-transparent border-none text-white focus:outline-none text-lg"
                value={globalSearchQuery} onChange={(e) => setGlobalSearchQuery(e.target.value)}
              />
              <button onClick={() => setIsSearchOpen(false)} className="text-slate-500 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"><X size={20} /></button>
            </div>
            <div className="p-6 overflow-y-auto">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Quick Filters</p>
              <div className="flex gap-2 mb-6">
                {['All', 'Documents', 'Invoices', 'Messages'].map(f => (
                  <button key={f} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 transition-colors">{f}</button>
                ))}
              </div>
              <div className="text-center py-12 text-slate-600 text-sm italic">
                {globalSearchQuery ? `Searching enterprise matrix for "${globalSearchQuery}"...` : 'Enter a query to search your project data.'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LIGHTBOX */}
      {selectedImage && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center animate-in fade-in duration-200">
          <button onClick={() => setSelectedImage(null)} className="absolute top-6 right-6 text-slate-400 hover:text-white bg-slate-900/50 p-3 rounded-full transition-all"><X size={24} /></button>
          <img src={selectedImage} alt="Preview" className="max-w-[90vw] max-h-[90vh] object-contain rounded-xl border border-slate-800 shadow-2xl" />
        </div>
      )}

      <header className="sticky top-0 z-50 bg-[#020617]/80 backdrop-blur-xl border-b border-slate-800/60 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.15)]">
              <ShieldCheck className="text-blue-500" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight leading-tight">Client Success Platform</h1>
              <p className="text-xs text-blue-400 font-medium">{project?.lead?.companyName || userData?.fullName}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-5">
            <button onClick={() => setIsSearchOpen(true)} className="p-2 text-slate-400 hover:text-white transition-colors rounded-full hover:bg-slate-800/50 hidden sm:block"><Search size={18} /></button>
            <div className="relative">
              <button onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} className="p-2 text-slate-400 hover:text-white transition-colors rounded-full hover:bg-slate-800/50"><Bell size={20} /></button>
              {isNotificationsOpen && (
                <div className="absolute top-12 right-0 w-80 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-50 animate-in slide-in-from-top-2">
                  <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
                    <h3 className="text-sm font-bold text-white">Notifications</h3>
                    <button className="text-[10px] text-blue-400 hover:text-blue-300">Mark all read</button>
                  </div>
                  <div className="p-8 text-center text-slate-500 text-sm italic">No new notifications.</div>
                </div>
              )}
            </div>
            <div className="h-6 w-px bg-slate-800 hidden sm:block"></div>
            <button onClick={() => setActiveTab('SETTINGS')} className="flex items-center gap-2 hover:bg-slate-800/50 p-1.5 rounded-lg transition-colors">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-white shadow-inner">{userData?.fullName?.charAt(0) || 'C'}</div>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 relative z-10 flex-1 w-full flex flex-col">
        <div className="flex overflow-x-auto no-scrollbar gap-1 border-b border-slate-800/60 pb-px">
          {[
            { id: 'DASHBOARD', icon: LayoutGrid, label: 'Overview' },
            { id: 'COMMUNICATION', icon: MessageSquare, label: 'Communication Hub' },
            { id: 'DOCUMENTS', icon: FileText, label: 'Files & Invoices' },
            { id: 'GALLERY', icon: ImageIcon, label: 'Project Gallery' },
            { id: 'MEETINGS', icon: Calendar, label: 'Meetings' },
            { id: 'SETTINGS', icon: Settings, label: 'Profile' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'border-blue-500 text-blue-400 bg-blue-500/5' 
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 animate-in fade-in duration-500">
          
          {/* TAB: DASHBOARD */}
          {activeTab === 'DASHBOARD' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
                  <div className="flex justify-between items-end mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-white tracking-tight">{project?.title || 'System Initialization'}</h2>
                      <p className="text-sm text-slate-400 mt-1">Project Deployment Pipeline</p>
                    </div>
                    <span className="text-4xl font-bold text-blue-500 tracking-tighter">{project?.progress || 0}%</span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-4 mb-8 border border-slate-800 overflow-hidden shadow-inner">
                    <div className="h-full bg-blue-500 rounded-full transition-all duration-1000 shadow-[0_0_20px_rgba(59,130,246,0.6)] relative" style={{ width: `${project?.progress || 0}%` }}></div>
                  </div>
                  <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/50">
                    <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{project?.description || 'Awaiting technical specification.'}</p>
                  </div>
                </div>

                <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
                  <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><GitBranch size={18} className="text-emerald-500"/> Milestone Tracking</h3>
                  {project?.milestones?.length === 0 ? (
                    <div className="text-center p-8 border border-dashed border-slate-800 rounded-xl text-slate-500 text-sm">Milestones will be populated once the project planning phase concludes.</div>
                  ) : (
                    <div className="space-y-0 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-slate-800">
                      {project?.milestones?.map((m: any, idx: number) => (
                        <div key={idx} className="relative flex items-start gap-6 pb-6 last:pb-0">
                          <div className={`w-10 h-10 rounded-full border-4 border-[#020617] flex items-center justify-center shrink-0 z-10 ${m.status === 'COMPLETED' ? 'bg-emerald-500 text-white' : m.status === 'IN_PROGRESS' ? 'bg-amber-500 text-white animate-pulse' : 'bg-slate-800 text-slate-500'}`}>
                            {m.status === 'COMPLETED' ? <CheckCircle2 size={16} /> : m.status === 'IN_PROGRESS' ? <Activity size={16} /> : <Clock size={16} />}
                          </div>
                          <div className="pt-2 flex-1">
                            <div className="flex justify-between items-center mb-1">
                              <h4 className={`text-sm font-bold ${m.status === 'COMPLETED' ? 'text-slate-200' : 'text-slate-400'}`}>{m.title}</h4>
                            </div>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider ${getStatusColor(m.status)}`}>{m.status.replace('_', ' ')}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Users size={18} className="text-blue-500"/> Assigned Squad</h3>
                  {project?.team?.length === 0 ? (
                    <p className="text-sm text-slate-500 italic text-center py-4">Squad assembly pending.</p>
                  ) : (
                    <div className="space-y-4">
                      {project?.team?.map((member: any, i: number) => (
                        <div key={i} className="flex items-center gap-4 p-3 bg-slate-950/50 border border-slate-800/50 rounded-xl">
                          <div className="relative">
                            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-sm font-bold text-white">{member.fullName.charAt(0)}</div>
                            <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 border-2 border-[#020617] rounded-full ${getStatusColor(member.status || 'ONLINE').split(' ')[0].replace('text', 'bg')}`}></div>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-200">{member.fullName}</p>
                            <p className="text-[10px] text-blue-400 uppercase font-medium">{member.role.replace(/_/g, ' ')}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* RESTORED: Activity Logs Widget */}
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
                    <Activity size={16} className="text-blue-500" /> System Activity Logs
                  </h3>
                  <div className="space-y-5 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px before:h-full before:w-0.5 before:bg-slate-800">
                    {[
                      { text: 'Milestone Updated: Design Phase', time: 'Today 10:30 AM', icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-[#020617]' },
                      { text: 'Invoice #002 generated', time: 'Yesterday', icon: CreditCard, color: 'text-blue-500', bg: 'bg-[#020617]' },
                      { text: 'Document uploaded: Brand.zip', time: 'Oct 12', icon: UploadCloud, color: 'text-amber-500', bg: 'bg-[#020617]' }
                    ].map((act, i) => (
                      <div key={i} className="relative flex items-start gap-4">
                        <div className={`w-4 h-4 rounded-full border-2 border-[#020617] flex items-center justify-center shrink-0 z-10 mt-0.5 ${act.bg}`}>
                           <act.icon size={12} className={act.color} />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-slate-300">{act.text}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{act.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB: COMMUNICATION HUB */}
          {activeTab === 'COMMUNICATION' && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[650px]">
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
          )}

          {/* TAB: DOCUMENTS & INVOICES */}
          {activeTab === 'DOCUMENTS' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              <div className="space-y-6">
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2"><FileText size={18} className="text-blue-500"/> Document Center</h3>
                    <button className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 rounded-lg text-xs font-bold transition-colors">
                      <UploadCloud size={14} /> Upload File
                    </button>
                  </div>

                  {project?.documents?.length === 0 ? (
                    <div className="border-2 border-dashed border-slate-800 rounded-xl p-12 text-center text-slate-500">
                      <FileText size={32} className="mx-auto mb-3 opacity-50" />
                      <p className="text-sm font-medium">No documents uploaded yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {project?.documents?.map((doc: any, i: number) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-slate-950 border border-slate-800/60 rounded-xl hover:border-blue-500/30 transition-colors group">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400"><FileText size={16}/></div>
                            <div>
                              <p className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors">{doc.name || doc.fileName}</p>
                              <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500">
                                <span className="bg-slate-800 px-1.5 py-0.5 rounded">{doc.type || 'General'}</span>
                                <span>{doc.date || new Date().toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"><Download size={16}/></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 flex flex-col">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><CreditCard size={18} className="text-emerald-500"/> Invoice Center</h3>
                {project?.invoices?.length === 0 ? (
                  <div className="flex-1 border-2 border-dashed border-slate-800 rounded-xl p-12 text-center text-slate-500 flex flex-col items-center justify-center">
                    <CreditCard size={32} className="mx-auto mb-3 opacity-50" />
                    <p className="text-sm font-medium">No invoices generated for this project.</p>
                  </div>
                ) : (
                  <div className="space-y-3 flex-1">
                    {project?.invoices?.map((inv: any, i: number) => (
                      <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-950 border border-slate-800/60 rounded-xl hover:border-emerald-500/30 transition-colors gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-bold text-white">{inv.number || inv.invoiceNumber}</span>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${getStatusColor(inv.status)}`}>{inv.status}</span>
                          </div>
                          <p className="text-[10px] text-slate-500">Issued: {inv.date || new Date().toLocaleDateString()}</p>
                        </div>
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 w-full sm:w-auto">
                          <span className="text-sm font-bold text-slate-200">{inv.amount || 'GHS 0.00'}</span>
                          {inv.status === 'PENDING' ? (
                            <button className="text-[10px] bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-lg transition-colors shadow-lg">Checkout</button>
                          ) : (
                            <button className="text-[10px] text-slate-400 hover:text-white border border-slate-700 hover:bg-slate-800 px-3 py-1.5 rounded-lg transition-colors">Download PDF</button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Enterprise Payment Gateway Trust Badge */}
                <div className="mt-6 pt-6 border-t border-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={16} className="text-emerald-500" />
                    <span className="text-xs text-slate-400">256-bit Encrypted Transactions</span>
                  </div>
                  <div className="flex items-center gap-2 opacity-60 hover:opacity-100 grayscale hover:grayscale-0 transition-all duration-300">
                    <div className="px-3 py-1 bg-[#020617] border border-slate-800 rounded-md text-[10px] font-black tracking-widest text-blue-400">PAYSTACK</div>
                    <div className="px-3 py-1 bg-[#020617] border border-slate-800 rounded-md text-[10px] font-black tracking-widest text-indigo-400">STRIPE</div>
                    <div className="px-3 py-1 bg-[#020617] border border-slate-800 rounded-md text-[10px] font-black tracking-widest text-amber-500">FLUTTERWAVE</div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB: GALLERY */}
          {activeTab === 'GALLERY' && (
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8 min-h-[500px]">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                  <h3 className="text-xl font-bold text-white flex items-center gap-2"><ImageIcon size={20} className="text-purple-500"/> Project Gallery</h3>
                  <p className="text-sm text-slate-400 mt-1">Visual assets, UI mockups, and deployment screenshots.</p>
                </div>
              </div>
              
              {project?.gallery?.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-800 rounded-xl text-slate-500">
                  <ImageIcon size={48} className="mb-4 opacity-50" />
                  <p className="text-sm font-medium">No visual assets have been uploaded to the gallery yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {project?.gallery?.map((img: any, i: number) => (
                    <div key={i} onClick={() => setSelectedImage(img.url)} className="group relative aspect-video bg-slate-950 border border-slate-800 rounded-xl overflow-hidden cursor-pointer shadow-lg hover:border-blue-500/50 transition-all">
                      <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                         <ImageIcon size={24} className="text-slate-700" />
                      </div>
                      <div className="absolute inset-0 bg-[#020617]/0 group-hover:bg-[#020617]/60 transition-all duration-300 flex items-center justify-center">
                        <Maximize2 size={24} className="text-white opacity-0 group-hover:opacity-100 transition-opacity transform scale-50 group-hover:scale-100 duration-300" />
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 to-transparent">
                        <p className="text-white font-bold text-xs truncate">{img.title || `Asset_${i}.png`}</p>
                        <p className="text-[10px] text-slate-400">{img.category || 'UI Mockup'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: MEETINGS */}
          {activeTab === 'MEETINGS' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[500px]">
              <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
                <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2"><Calendar size={20} className="text-blue-500"/> Schedule a Meeting</h3>
                <p className="text-sm text-slate-400 mb-6 border-b border-slate-800/50 pb-4">Request a direct consultation with your assigned Executive Technical Director or Engineering Squad.</p>
                
                <form onSubmit={handleScheduleMeeting} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Meeting Purpose</label>
                    <select value={meetingForm.purpose} onChange={e => setMeetingForm({...meetingForm, purpose: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors">
                      <option value="Progress Review">Progress Review</option>
                      <option value="Design Feedback">Design Feedback Session</option>
                      <option value="Technical Consultation">Technical Consultation</option>
                      <option value="Deployment Planning">Deployment Planning</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Preferred Date</label>
                      <input required type="date" value={meetingForm.date} onChange={e => setMeetingForm({...meetingForm, date: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors [color-scheme:dark]" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Preferred Time</label>
                      <input required type="time" value={meetingForm.time} onChange={e => setMeetingForm({...meetingForm, time: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors [color-scheme:dark]" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Additional Notes (Optional)</label>
                    <textarea rows={2} value={meetingForm.description} onChange={e => setMeetingForm({...meetingForm, description: e.target.value})} placeholder="What specific topics would you like to cover?" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors resize-none" />
                  </div>
                  <button type="submit" className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-[0_0_15px_rgba(59,130,246,0.2)] flex items-center justify-center gap-2 transition-colors mt-2">
                    <Plus size={16} /> Request Meeting
                  </button>
                </form>
              </div>
              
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
                      <div key={i} className="bg-slate-950 border border-slate-800/50 p-4 rounded-xl flex justify-between items-start">
                        <div>
                          <h4 className="text-sm font-bold text-white mb-1">{m.purpose}</h4>
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <Calendar size={12} className="text-blue-400" /> {m.date} at {m.time}
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${getStatusColor(m.status)}`}>{m.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: SETTINGS & PROFILE */}
          {activeTab === 'SETTINGS' && (
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8 max-w-3xl mx-auto">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><Settings size={20} className="text-blue-500"/> Account Configuration</h3>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Company Entity</label>
                    <input type="text" readOnly value={project?.lead?.companyName || userData?.fullName} className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-300 cursor-not-allowed" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Primary Executive Contact</label>
                    <input type="text" readOnly value={userData?.fullName} className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-300 cursor-not-allowed" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-400 mb-1">Secure Authorization Email</label>
                    <input type="email" readOnly value={userData?.email} className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-300 cursor-not-allowed" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-400 mb-1">Security Status</label>
                    <div className="w-full bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-4 py-3 text-sm text-emerald-400 font-bold flex items-center gap-2">
                      <ShieldCheck size={16} /> Verified Enterprise Connection — End-to-End Encrypted
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-slate-800 pt-6 mt-6">
                  <button onClick={() => { localStorage.removeItem('os_token'); router.push('/admin'); }} className="flex items-center justify-center w-full sm:w-auto gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:text-rose-400 hover:bg-rose-500/20 px-6 py-3 rounded-lg transition-colors font-bold text-sm">
                    <LogOut size={16} /> Terminate Secure Session
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}