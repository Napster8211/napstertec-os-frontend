"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function ExecutiveDashboard() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [userData, setUserData] = useState<any>(null);

  useEffect(() => {
    const verifySession = async () => {
      console.log("[FRONTEND CATCHER] 🔍 Starting session verification...");
      const token = localStorage.getItem('os_token');
      
      if (!token) {
        console.warn("[FRONTEND CATCHER] ⚠️ No token found. Evacuating to login.");
        router.push('/admin');
        return;
      }

      try {
        const res = await fetch('https://napstertec-os-backend.onrender.com/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (res.ok) {
          const data = await res.json();
          setUserData(data.user);
          setIsAuthorized(true);
          
          // Fire the new Sonner notification system!
          toast.success(`Welcome back, ${data.user.fullName}`, {
            description: "Security clearance verified. OS Command is online.",
          });

        } else {
          localStorage.removeItem('os_token');
          router.push('/admin'); 
        }
      } catch (error) {
        console.error("Dashboard Auth Error:", error);
        router.push('/admin');
      }
    };

    verifySession();
  }, [router]);

  // Clean, dark-mode loading state
  if (!isAuthorized) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="text-blue-500/50 font-mono text-sm tracking-widest flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          VERIFYING CREDENTIALS...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header Matrix - Duplicate Terminate Session button removed */}
      <div className="pb-6 border-b border-slate-800/60">
        <h1 className="text-3xl font-bold text-white tracking-tight">Executive Overview</h1>
        <p className="text-slate-400 mt-1 text-sm">
          Welcome back, <span className="text-blue-400 font-medium">{userData?.fullName}</span>. 
          Clearance Level: <span className="font-mono text-xs bg-slate-800 px-2 py-0.5 rounded text-slate-300 ml-2">
            {userData?.role?.replace(/_/g, ' ')}
          </span>
        </p>
      </div>

      {/* KPI Telemetry Grid */}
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

      {/* Placeholder for future Modules */}
      <div className="bg-slate-900/20 border border-slate-800/60 rounded-xl p-8 min-h-[400px] flex items-center justify-center relative overflow-hidden">
        {/* Futuristic grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        
        <div className="text-center space-y-3 relative z-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-500/10 mb-2 border border-blue-500/20">
            <span className="text-blue-500 text-xl">⚡</span>
          </div>
          <div className="text-slate-300 font-medium tracking-tight text-lg">System Core Online</div>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            The command center is awaiting modular expansion. Select an operation from your global matrix to initiate data rendering.
          </p>
        </div>
      </div>

    </div>
  );
}