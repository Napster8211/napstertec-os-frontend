"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { 
  ShieldCheck, Activity, Clock, Link as LinkIcon, GitBranch, Users, 
  LayoutGrid, MessageSquarePlus, Send, AlertCircle, FileText, CreditCard, 
  BarChart, Image as ImageIcon, Bell, CheckCircle2, ChevronRight, User
} from 'lucide-react';

export default function PremiumClientPortal() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [project, setProject] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Navigation State
  const [activeTab, setActiveTab] = useState('DASHBOARD');

  // Legacy Support Ticket State
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);
  const [ticketForm, setTicketForm] = useState({ subject: '', description: '', priority: 'NORMAL' });

  useEffect(() => {
    const fetchClientTelemetry = async () => {
      const token = localStorage.getItem('os_token');
      if (!token) {
        router.push('/admin');
        return;
      }

      try {
        const authRes = await fetch('https://napstertec-os-backend.onrender.com/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!authRes.ok) throw new Error("Clearance Revoked");
        const authData = await authRes.json();
        
        if (authData.user.role !== 'CLIENT') {
          toast.error("Restricted", { description: "Workspace reserved for active clients." });
          router.push('/admin/dashboard');
          return;
        }

        setUserData(authData.user);
        setIsAuthorized(true);

        const projectRes = await fetch('https://napstertec-os-backend.onrender.com/api/client/project', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (projectRes.ok) {
          const projectData = await projectRes.json();
          setProject(projectData.project);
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

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;
    setIsSubmittingTicket(true);
    const token = localStorage.getItem('os_token');

    try {
      const res = await fetch('https://napstertec-os-backend.onrender.com/api/client/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ...ticketForm, projectId: project.id })
      });

      if (res.ok) {
        toast.success("Transmission Sent", { description: "The engineering squad has been notified." });
        setTicketForm({ subject: '', description: '', priority: 'NORMAL' });
      } else {
        toast.error("Transmission Failed");
      }
    } catch (error) {
      toast.error("System Error");
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'PLANNING': return { text: 'Architecture Planning', progress: 15, color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20', bar: 'bg-slate-500' };
      case 'DEVELOPMENT': return { text: 'In Active Development', progress: 45, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20', bar: 'bg-blue-500' };
      case 'TESTING': return { text: 'Quality Assurance', progress: 75, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', bar: 'bg-amber-500' };
      case 'DEPLOYED': return { text: 'Live & Deployed', progress: 100, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', bar: 'bg-emerald-500' };
      case 'MAINTENANCE': return { text: 'Ongoing Maintenance', progress: 100, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20', bar: 'bg-purple-500' };
      default: return { text: 'Status Unknown', progress: 0, color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20', bar: 'bg-slate-500' };
    }
  };

  if (!isAuthorized || isLoading) {
    return (
      <div className="flex h-screen bg-[#020617] items-center justify-center">
        <div className="text-blue-500/60 font-mono text-sm tracking-widest flex flex-col items-center gap-5">
          <div className="relative flex justify-center items-center">
            <div className="absolute w-12 h-12 border-t-2 border-blue-500 rounded-full animate-spin"></div>
            <div className="w-8 h-8 border-b-2 border-emerald-500 rounded-full animate-spin animation-delay-150"></div>
          </div>
          Loading Client Workspace...
        </div>
      </div>
    );
  }

  const projectMetrics = project ? getStatusDisplay(project.status) : getStatusDisplay('UNKNOWN');

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans relative overflow-hidden">
      {/* Background Cyber-Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      {/* Top Header Navigation */}
      <header className="sticky top-0 z-50 bg-[#020617]/80 backdrop-blur-md border-b border-slate-800/60 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.15)]">
              <ShieldCheck className="text-blue-500" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight leading-tight">NapsterTec Workspace</h1>
              <p className="text-xs text-blue-400 font-medium">{project?.lead?.companyName || userData.fullName}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-slate-400 hover:text-white transition-colors rounded-full hover:bg-slate-800/50">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
            </button>
            <div className="h-6 w-px bg-slate-800"></div>
            <button onClick={() => { localStorage.removeItem('os_token'); router.push('/admin'); }} className="text-xs font-bold text-slate-400 hover:text-rose-400 transition-colors uppercase tracking-wider">
              Secure Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-8 relative z-10">
        
        {!project ? (
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-16 text-center flex flex-col items-center justify-center min-h-[500px]">
            <LayoutGrid className="text-slate-600 mb-6" size={56} />
            <h2 className="text-2xl font-bold text-white mb-3">Awaiting Infrastructure Provisioning</h2>
            <p className="text-slate-500 max-w-lg text-sm leading-relaxed">
              Your digital ecosystem is currently being initialized by the NapsterTec engineering team. Real-time telemetry, documents, and progress tracking will populate here automatically.
            </p>
          </div>
        ) : (
          <>
            {/* Executive Summary Dashboard */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-5 backdrop-blur-sm">
                <p className="text-xs text-slate-500 font-medium mb-1 uppercase tracking-wider">Project Status</p>
                <div className="text-lg font-bold text-white flex items-center gap-2">
                  <Activity size={16} className={projectMetrics.color} />
                  {projectMetrics.text}
                </div>
              </div>
              <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-5 backdrop-blur-sm">
                <p className="text-xs text-slate-500 font-medium mb-1 uppercase tracking-wider">Target Delivery</p>
                <div className="text-lg font-bold text-white flex items-center gap-2">
                  <Clock size={16} className="text-amber-500" />
                  {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'Under Review'}
                </div>
              </div>
              <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-5 backdrop-blur-sm">
                <p className="text-xs text-slate-500 font-medium mb-1 uppercase tracking-wider">Outstanding Balance</p>
                <div className="text-lg font-bold text-white flex items-center gap-2">
                  <CreditCard size={16} className="text-emerald-500" />
                  GHS 0.00
                </div>
              </div>
              <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-5 backdrop-blur-sm">
                <p className="text-xs text-slate-500 font-medium mb-1 uppercase tracking-wider">Unread Messages</p>
                <div className="text-lg font-bold text-white flex items-center gap-2">
                  <MessageSquarePlus size={16} className="text-blue-500" />
                  0 New
                </div>
              </div>
            </div>

            {/* Modular Navigation */}
            <div className="flex overflow-x-auto no-scrollbar gap-2 border-b border-slate-800/60 pb-px">
              {[
                { id: 'DASHBOARD', icon: LayoutGrid, label: 'Overview & Progress' },
                { id: 'TIMELINE', icon: GitBranch, label: 'Timeline & Milestones' },
                { id: 'DOCUMENTS', icon: FileText, label: 'Documents & Invoices' },
                { id: 'SUPPORT', icon: AlertCircle, label: 'Support & Comms' },
                { id: 'ANALYTICS', icon: BarChart, label: 'Telemetry & Previews' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-3 text-sm font-medium transition-all border-b-2 whitespace-nowrap ${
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

            {/* --- TAB CONTENT RENDERER --- */}
            <div className="animate-in fade-in duration-500">
              
              {/* TAB 1: OVERVIEW & PROGRESS */}
              {activeTab === 'DASHBOARD' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-6">
                    {/* Progress Tracker */}
                    <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden group">
                      <div className="flex justify-between items-end mb-4">
                        <h3 className="text-lg font-bold text-white tracking-tight">Development Pipeline</h3>
                        <span className="text-2xl font-bold text-white">{projectMetrics.progress}%</span>
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="w-full bg-slate-950 rounded-full h-3 mb-8 border border-slate-800/50 overflow-hidden">
                        <div className={`h-3 rounded-full transition-all duration-1000 ${projectMetrics.bar} shadow-[0_0_15px_rgba(59,130,246,0.5)]`} style={{ width: `${projectMetrics.progress}%` }}></div>
                      </div>

                      {/* Phase Indicators */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-medium">
                        <div className="flex flex-col gap-1">
                          <CheckCircle2 size={16} className="text-emerald-500" />
                          <span className="text-slate-300">Requirements</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <CheckCircle2 size={16} className={projectMetrics.progress >= 45 ? 'text-emerald-500' : 'text-slate-600'} />
                          <span className={projectMetrics.progress >= 45 ? 'text-slate-300' : 'text-slate-500'}>Development</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <Clock size={16} className={projectMetrics.progress === 75 ? 'text-amber-500' : projectMetrics.progress > 75 ? 'text-emerald-500' : 'text-slate-600'} />
                          <span className={projectMetrics.progress >= 75 ? 'text-slate-300' : 'text-slate-500'}>Testing</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className={`w-4 h-4 rounded-full border-2 ${projectMetrics.progress === 100 ? 'bg-emerald-500 border-emerald-500' : 'border-slate-600'}`}></div>
                          <span className={projectMetrics.progress === 100 ? 'text-slate-300' : 'text-slate-500'}>Deployment</span>
                        </div>
                      </div>
                    </div>

                    {/* Spec Block */}
                    <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
                      <h3 className="text-sm font-bold text-slate-300 border-b border-slate-800/50 pb-3 mb-4">Technical Specification</h3>
                      <p className="text-slate-400 text-sm leading-relaxed whitespace-pre-wrap">{project.description}</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {/* Dedicated Team Module */}
                    <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
                      <h3 className="text-sm font-bold text-slate-300 border-b border-slate-800/50 pb-3 mb-4 flex items-center gap-2">
                        <Users size={16} className="text-blue-500" /> Dedicated Squad
                      </h3>
                      {project.team && project.team.length > 0 ? (
                        <div className="space-y-4">
                          {project.team.map((member: any, i: number) => (
                            <div key={i} className="flex items-center gap-3 p-2 hover:bg-slate-800/30 rounded-lg transition-colors">
                              <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sm font-bold text-white shadow-inner">
                                {member.fullName.charAt(0)}
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-200">{member.fullName}</p>
                                <p className="text-[10px] text-blue-400 uppercase tracking-wider font-medium">{member.role.replace(/_/g, ' ')}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-slate-500 text-sm italic">Engineers are being allocated.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: TIMELINE & MILESTONES (Mocked Data for UI setup) */}
              {activeTab === 'TIMELINE' && (
                <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-8">
                  <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                    <Activity size={20} className="text-blue-500" /> Recent Project Activity
                  </h3>
                  <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-800 before:to-transparent">
                    {/* Mocked Timeline Item */}
                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-[#020617] bg-emerald-500 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                        <CheckCircle2 size={16} />
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-slate-800/60 bg-slate-950 shadow-sm">
                        <div className="flex items-center justify-between mb-1">
                          <div className="font-bold text-slate-200 text-sm">System Architecture Drafted</div>
                          <time className="font-mono text-xs text-slate-500">Today</time>
                        </div>
                        <div className="text-slate-400 text-xs">Initial database schemas and frontend layouts have been finalized by the engineering team.</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: DOCUMENTS & INVOICES */}
              {activeTab === 'DOCUMENTS' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Invoices */}
                  <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <CreditCard size={18} className="text-emerald-500" /> Billing Center
                    </h3>
                    <div className="border border-slate-800/50 rounded-lg p-4 bg-slate-950 flex justify-between items-center">
                      <div>
                        <p className="text-sm font-bold text-slate-200">INV-2026-001</p>
                        <p className="text-xs text-slate-500 mt-1">Due: {new Date().toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-white">GHS 5,000.00</p>
                        <span className="text-[10px] font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded mt-1 inline-block">PENDING</span>
                      </div>
                    </div>
                  </div>

                  {/* Documents */}
                  <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <FileText size={18} className="text-blue-500" /> Secure Documents
                    </h3>
                    <div className="border border-slate-800/50 rounded-lg p-4 bg-slate-950 flex justify-between items-center hover:border-blue-500/30 transition-colors cursor-pointer group">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500/10 rounded text-blue-500"><FileText size={16}/></div>
                        <div>
                          <p className="text-sm font-bold text-slate-200 group-hover:text-blue-400 transition-colors">Project_Proposal.pdf</p>
                          <p className="text-xs text-slate-500 mt-0.5">Uploaded by NapsterTec Admin</p>
                        </div>
                      </div>
                      <button className="text-xs text-slate-400 hover:text-white border border-slate-700 px-3 py-1 rounded">Download</button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: SUPPORT & COMMUNICATIONS */}
              {activeTab === 'SUPPORT' && (
                <div className="max-w-3xl mx-auto">
                  <div className="bg-slate-900/40 border border-blue-900/30 rounded-2xl p-8 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-transparent pointer-events-none" />
                    <h3 className="text-lg font-bold text-white mb-2 relative z-10 flex items-center gap-2">
                      <AlertCircle size={20} className="text-blue-500" /> Engineering Support Request
                    </h3>
                    <p className="text-sm text-slate-400 mb-6 relative z-10">Bypass email. Submit priority bug reports or feature requests directly to your assigned developers.</p>
                    
                    <form onSubmit={handleTicketSubmit} className="space-y-4 relative z-10">
                      <input required type="text" placeholder="Issue Subject" value={ticketForm.subject} onChange={e => setTicketForm({...ticketForm, subject: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors" />
                      <select value={ticketForm.priority} onChange={e => setTicketForm({...ticketForm, priority: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors cursor-pointer">
                        <option value="LOW">Low Priority (Question / Copy Change)</option>
                        <option value="NORMAL">Normal Priority (Feature Request)</option>
                        <option value="URGENT">Urgent Priority (System Offline)</option>
                      </select>
                      <textarea required rows={4} placeholder="Describe the request in detail..." value={ticketForm.description} onChange={e => setTicketForm({...ticketForm, description: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:border-blue-500 transition-colors resize-none" />
                      <button type="submit" disabled={isSubmittingTicket} className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-lg flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)] disabled:opacity-50">
                        {isSubmittingTicket ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Send size={16} /> Submit Direct to Engineers</>}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* TAB 5: ANALYTICS & PREVIEWS */}
              {activeTab === 'ANALYTICS' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <ImageIcon size={18} className="text-purple-500" /> Visual Previews
                    </h3>
                    <div className="aspect-video bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center text-slate-600 flex-col gap-2">
                      <ImageIcon size={32} />
                      <span className="text-sm font-medium">No visual assets uploaded yet.</span>
                    </div>
                  </div>
                  <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                        <BarChart size={18} className="text-emerald-500" /> Platform Telemetry
                      </h3>
                      <p className="text-sm text-slate-400">Analytics tracking will initialize automatically once your project status changes to DEPLOYED.</p>
                    </div>
                    <div className="mt-8 p-4 bg-slate-950 border border-slate-800/50 rounded-lg flex items-center justify-between text-slate-500 italic text-sm">
                      Awaiting deployment... <Activity size={16}/>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </>
        )}

      </main>
    </div>
  );
}