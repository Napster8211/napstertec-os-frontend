"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

// Custom Hooks
import { useClientPortal } from '../../hooks/useClientPortal';

// UI Library Imports
import { 
  ShieldCheck, Bell, Search, Settings, LogOut, 
  LayoutGrid, MessageSquare, FileText, ImageIcon, Calendar, X 
} from 'lucide-react';

// Modular Feature Imports
import DashboardTab from '../../features/portal/DashboardTab';
import CommunicationHub from '../../features/portal/CommunicationHub';
import DocumentCenter from '../../features/portal/DocumentCenter';
import ProjectGallery from '../../features/portal/ProjectGallery';
import MeetingScheduler from '../../features/portal/MeetingScheduler';
import ProfileCenter from '../../features/portal/ProfileCenter';

export default function EnterpriseClientPortal() {
  const router = useRouter();
  
  // Custom hook handles all the heavy lifting for API calls and State
  const { user, project, isLoading, error } = useClientPortal();
  
  // UI Routing & Overlay State
  const [activeTab, setActiveTab] = useState('DASHBOARD');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');

  // 1. Security Boundary: Auto-route on failure or invalid clearance
  if (error) {
    router.push('/admin');
    return null;
  }

  // 2. Enterprise Loading State
  if (isLoading) {
    return (
      <div className="flex h-screen bg-[#020617] items-center justify-center">
        <div className="text-blue-500/60 font-mono text-sm tracking-widest flex flex-col items-center gap-5">
          <div className="w-12 h-12 border-t-2 border-blue-500 border-r-2 border-r-transparent rounded-full animate-spin"></div>
          Initializing Enterprise Workspace...
        </div>
      </div>
    );
  }

  // 3. Session Management
  const handleLogout = () => {
    localStorage.removeItem('os_token');
    router.push('/admin');
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans relative overflow-hidden flex flex-col">
      {/* Background Aesthetic Blur */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      {/* GLOBAL COMMAND SEARCH OVERLAY */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-[100] bg-[#020617]/80 backdrop-blur-sm flex justify-center pt-24 px-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col h-max max-h-[70vh]">
            <div className="flex items-center px-4 py-3 border-b border-slate-800">
              <Search className="text-slate-500 mr-3" size={20} />
              <input 
                autoFocus 
                type="text" 
                placeholder="Search project matrix..." 
                className="flex-1 bg-transparent border-none text-white focus:outline-none text-lg"
                value={globalSearchQuery} 
                onChange={(e) => setGlobalSearchQuery(e.target.value)}
              />
              <button 
                onClick={() => setIsSearchOpen(false)} 
                className="text-slate-500 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-8 text-center text-slate-600 text-sm italic">
              {globalSearchQuery 
                ? `Searching for "${globalSearchQuery}"...` 
                : 'Enter a keyword to search your documents, invoices, and communications.'}
            </div>
          </div>
        </div>
      )}

      {/* ENTERPRISE HEADER */}
      <header className="sticky top-0 z-50 bg-[#020617]/80 backdrop-blur-xl border-b border-slate-800/60 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.15)]">
              <ShieldCheck className="text-blue-500" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight leading-tight">Client Success Platform</h1>
              <p className="text-xs text-blue-400 font-medium">{project?.lead?.companyName || user?.fullName}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-5">
            <button 
              onClick={() => setIsSearchOpen(true)} 
              className="p-2 text-slate-400 hover:text-white transition-colors rounded-full hover:bg-slate-800/50 hidden sm:block"
            >
              <Search size={18} />
            </button>
            
            <div className="relative">
                <button 
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} 
                  className="p-2 text-slate-400 hover:text-white transition-colors rounded-full hover:bg-slate-800/50"
                >
                  <Bell size={20} />
                </button>
                {isNotificationsOpen && (
                    <div className="absolute top-12 right-0 w-80 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-6 z-50 animate-in slide-in-from-top-2">
                        <p className="text-xs text-slate-500 italic text-center">No new notifications.</p>
                    </div>
                )}
            </div>
            
            <div className="h-6 w-px bg-slate-800 hidden sm:block"></div>
            
            <button 
              onClick={handleLogout} 
              className="flex items-center gap-2 hover:bg-rose-500/10 p-1.5 rounded-lg transition-colors text-rose-500"
              title="Secure Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* WORKSPACE MAIN AREA */}
      <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 relative z-10 flex-1 w-full flex flex-col">
        
        {/* MODULAR NAVIGATION TAB BAR */}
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

        {/* COMPONENT ROUTER ENGINE */}
        <div className="flex-1">
          {activeTab === 'DASHBOARD' && <DashboardTab project={project} />}
          {activeTab === 'COMMUNICATION' && <CommunicationHub project={project} user={user} />}
          {activeTab === 'DOCUMENTS' && <DocumentCenter project={project} />}
          {activeTab === 'GALLERY' && <ProjectGallery project={project} />}
          {activeTab === 'MEETINGS' && <MeetingScheduler project={project} />}
          {activeTab === 'SETTINGS' && <ProfileCenter project={project} user={user} />}
        </div>

      </main>
    </div>
  );
}