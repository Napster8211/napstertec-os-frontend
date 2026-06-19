"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  LayoutDashboard, Activity, Target, Users, Briefcase, 
  CreditCard, FolderGit2, Rocket, LifeBuoy, AlertTriangle, 
  TrendingUp, Clock, CheckCircle2, ArrowRight
} from 'lucide-react';
import { User } from '../../../types';
import { authService } from '../../../services/authService';

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Enterprise Authentication Guard
  useEffect(() => {
    const initializeCommandCenter = async () => {
      try {
        // In Phase 2, this will hit your actual /api/auth/me endpoint via authService
        const token = localStorage.getItem('os_token');
        if (!token) throw new Error("No secure token found");

        // Mocking the user response for now to allow UI development
        setUser({
          id: 'admin-1',
          email: 'napster@napstertec.com',
          fullName: 'Sayibu',
          role: 'EXECUTIVE_TECHNICAL_DIRECTOR',
          isActive: true
        });
      } catch (error) {
        authService.terminateSession();
      } finally {
        setIsLoading(false);
      }
    };

    initializeCommandCenter();
  }, [router]);

  if (isLoading) {
    return (
      <div className="flex h-screen bg-[#020617] items-center justify-center">
        <div className="text-blue-500/60 font-mono text-sm tracking-widest flex flex-col items-center gap-5">
          <div className="w-12 h-12 border-t-2 border-blue-500 border-r-2 border-r-transparent rounded-full animate-spin"></div>
          Waking OS Command Engine...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-6 lg:p-8 relative overflow-hidden">
      {/* OS Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              <Activity className="text-blue-500" size={28} />
              Operations Center
            </h1>
            <p className="text-slate-400 mt-2 text-sm">
              System nominal. Welcome back, Executive Director.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-slate-900/50 border border-slate-800 rounded-lg p-2 px-4 shadow-lg">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-bold text-emerald-500 tracking-widest uppercase">Live Telemetry</span>
          </div>
        </div>

        {/* KPI EXECUTIVE SUMMARY */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Monthly Revenue', value: 'GHS 45,200', trend: '+12.5%', icon: CreditCard, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
            { label: 'Active Projects', value: '8', trend: '2 Pending', icon: FolderGit2, color: 'text-blue-500', bg: 'bg-blue-500/10' },
            { label: 'New Leads (Pipeline)', value: '14', trend: '+3 This Week', icon: Target, color: 'text-purple-500', bg: 'bg-purple-500/10' },
            { label: 'Open Support Tickets', value: '3', trend: '1 Urgent', icon: LifeBuoy, color: 'text-amber-500', bg: 'bg-amber-500/10' }
          ].map((kpi, i) => (
            <div key={i} className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 hover:border-slate-700 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl ${kpi.bg}`}>
                  <kpi.icon size={20} className={kpi.color} />
                </div>
                <span className="text-xs font-medium text-slate-500 bg-slate-950 px-2 py-1 rounded-md border border-slate-800">
                  {kpi.trend}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-1">{kpi.value}</h3>
              <p className="text-sm font-medium text-slate-400">{kpi.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN: CRITICAL OPERATIONS */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Projects At Risk & Deployments */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <AlertTriangle size={18} className="text-amber-500" />
                  Attention Required
                </h3>
                <button className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1">
                  View All Projects <ArrowRight size={14} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                {/* Mock Alert Item */}
                <div className="flex items-start justify-between p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                  <div className="flex gap-4">
                    <div className="mt-1"><FolderGit2 size={18} className="text-amber-500" /></div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-200">Tacorabama E-Commerce Update</h4>
                      <p className="text-xs text-slate-400 mt-1">Deadline approaching in 48 hours. Frontend integration pending.</p>
                    </div>
                  </div>
                  <button className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-medium text-white hover:bg-slate-800 transition-colors">
                    Review
                  </button>
                </div>
                
                {/* Mock Deployment Item */}
                <div className="flex items-start justify-between p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
                  <div className="flex gap-4">
                    <div className="mt-1"><Rocket size={18} className="text-emerald-500" /></div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-200">BizFlow Ghana App</h4>
                      <p className="text-xs text-slate-400 mt-1">Awaiting final executive approval for production deployment.</p>
                    </div>
                  </div>
                  <button className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-xs font-bold text-white transition-colors shadow-lg shadow-emerald-500/20">
                    Authorize Deploy
                  </button>
                </div>
              </div>
            </div>

            {/* Business Development Pipeline */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <TrendingUp size={18} className="text-blue-500" />
                  Recent Deal Flow
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-400">
                  <thead className="text-xs uppercase bg-slate-950/50 text-slate-500 border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4 font-bold">Client / Prospect</th>
                      <th className="px-6 py-4 font-bold">Stage</th>
                      <th className="px-6 py-4 font-bold">Value</th>
                      <th className="px-6 py-4 font-bold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    <tr className="hover:bg-slate-800/20 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-200">Northern Logistics Co.</td>
                      <td className="px-6 py-4"><span className="px-2 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded text-[10px] font-bold tracking-wider">PROPOSAL SENT</span></td>
                      <td className="px-6 py-4 text-slate-300">GHS 12,500</td>
                      <td className="px-6 py-4"><button className="text-blue-400 hover:text-blue-300">View</button></td>
                    </tr>
                    <tr className="hover:bg-slate-800/20 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-200">Tamale Tech Hub</td>
                      <td className="px-6 py-4"><span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded text-[10px] font-bold tracking-wider">CLOSED WON</span></td>
                      <td className="px-6 py-4 text-slate-300">GHS 28,000</td>
                      <td className="px-6 py-4"><button className="text-blue-400 hover:text-blue-300">View</button></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: TEAM & SCHEDULING */}
          <div className="space-y-8">
            
            {/* Upcoming Meetings */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
                <Clock size={16} className="text-blue-500" /> Today's Schedule
              </h3>
              <div className="space-y-4">
                <div className="flex gap-4 p-3 bg-slate-950 border border-slate-800 rounded-xl">
                  <div className="flex flex-col items-center justify-center px-3 border-r border-slate-800">
                    <span className="text-xs text-slate-500 font-bold uppercase">PM</span>
                    <span className="text-lg font-bold text-white">2:00</span>
                  </div>
                  <div className="flex-1 py-1">
                    <p className="text-sm font-bold text-slate-200">Architecture Review</p>
                    <p className="text-xs text-slate-500 mt-0.5">Internal Team • Google Meet</p>
                  </div>
                </div>
                <div className="flex gap-4 p-3 bg-slate-950 border border-slate-800 rounded-xl">
                  <div className="flex flex-col items-center justify-center px-3 border-r border-slate-800">
                    <span className="text-xs text-slate-500 font-bold uppercase">PM</span>
                    <span className="text-lg font-bold text-white">4:30</span>
                  </div>
                  <div className="flex-1 py-1">
                    <p className="text-sm font-bold text-slate-200">Client Onboarding</p>
                    <p className="text-xs text-slate-500 mt-0.5">BizFlow Execs • Zoom</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Team Utilization */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
                <Users size={16} className="text-blue-500" /> Squad Utilization
              </h3>
              <div className="space-y-5">
                {[
                  { name: 'Husein', role: 'Full Stack', load: 85, status: 'ONLINE' },
                  { name: 'Sarah', role: 'Project Manager', load: 60, status: 'ONLINE' },
                  { name: 'David', role: 'UI/UX Design', load: 30, status: 'AWAY' }
                ].map((member, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-xs mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${member.status === 'ONLINE' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                        <span className="font-bold text-slate-200">{member.name}</span>
                        <span className="text-slate-500">({member.role})</span>
                      </div>
                      <span className="font-medium text-slate-400">{member.load}%</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-1.5 border border-slate-800">
                      <div className={`h-1.5 rounded-full ${member.load > 80 ? 'bg-amber-500' : 'bg-blue-500'}`} style={{ width: `${member.load}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}