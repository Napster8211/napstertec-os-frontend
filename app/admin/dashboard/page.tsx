"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ExecutiveDashboard() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [userData, setUserData] = useState<any>(null);

  useEffect(() => {
    const verifySession = async () => {
      console.log("[FRONTEND CATCHER] 🔍 Starting session verification...");
      
      const token = localStorage.getItem('os_token');
      console.log("[FRONTEND CATCHER] 📦 Token found in local storage:", token ? "YES" : "NO");
      
      if (!token) {
        console.warn("[FRONTEND CATCHER] ⚠️ No token found. Evacuating to login screen.");
        router.push('/admin');
        return;
      }

      try {
        console.log("[FRONTEND CATCHER] 📡 Sending token to Render engine...");
        const res = await fetch('https://napstertec-os-backend.onrender.com/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        console.log("[FRONTEND CATCHER] 📥 Render responded with status:", res.status);

        if (res.ok) {
          const data = await res.json();
          console.log("[FRONTEND CATCHER] 🟢 Auth Success! Welcome,", data.user.fullName);
          setUserData(data.user);
          setIsAuthorized(true);
        } else {
          const errorData = await res.json().catch(() => ({}));
          console.error("[FRONTEND CATCHER] ❌ Backend rejected the token. Reason:", errorData);
          localStorage.removeItem('os_token');
          router.push('/admin'); 
        }
      } catch (error) {
        console.error("[FRONTEND CATCHER] 🚨 CRITICAL NETWORK ERROR: Could not reach Render.", error);
        router.push('/admin');
      }
    };

    verifySession();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('os_token');
    router.push('/admin');
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <div className="text-slate-500 font-mono text-sm tracking-widest animate-pulse">
          VERIFYING SECURITY CREDENTIALS...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-white p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex justify-between items-end pb-6 border-b border-slate-800/60">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Executive Overview</h1>
            <p className="text-slate-400 mt-1 text-sm">
              Welcome back, <span className="text-blue-400 font-medium">{userData?.fullName}</span>. 
              Clearance Level: <span className="font-mono text-xs bg-slate-800 px-2 py-0.5 rounded text-slate-300 ml-1">{userData?.role?.replace(/_/g, ' ')}</span>
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-md">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-mono text-emerald-400 font-medium">OS ONLINE</span>
            </div>
            <button 
              onClick={handleLogout}
              className="px-4 py-1.5 bg-rose-950/40 hover:bg-rose-900/60 border border-rose-900/30 hover:border-rose-500/40 text-rose-400 text-xs font-semibold rounded-md transition-all"
            >
              Terminate Session
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: 'Total Active Projects', value: '--', desc: 'Syncing telemetry...' },
            { title: 'Leads Pipeline', value: '--', desc: 'Syncing telemetry...' },
            { title: 'Monthly Deployment Rate', value: '--', desc: 'Syncing telemetry...' },
            { title: 'System Health', value: '100%', desc: 'All nodes operational' }
          ].map((kpi, i) => (
            <div key={i} className="p-6 bg-slate-900/40 border border-slate-800/80 rounded-xl backdrop-blur-sm hover:border-blue-500/20 transition-all group">
              <p className="text-sm font-medium text-slate-500 group-hover:text-slate-400 transition-colors">{kpi.title}</p>
              <div className="text-3xl font-bold text-white my-1 tracking-tight">{kpi.value}</div>
              <p className={`text-xs font-mono ${kpi.value === '100%' ? 'text-emerald-400' : 'text-blue-400'}`}>{kpi.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-slate-900/20 border border-slate-800/60 rounded-xl p-6 min-h-[300px] flex items-center justify-center">
          <div className="text-center space-y-2">
            <div className="text-slate-600 font-mono text-xs">NO MODULE SELECTED</div>
            <p className="text-sm text-slate-400 max-w-md">Select an operation from your global management matrix to initiate local data rendering.</p>
          </div>
        </div>

      </div>
    </div>
  );
}