"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ExecutiveDashboard() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [userData, setUserData] = useState<any>(null);

  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem('os_token');
      
      if (!token) {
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
        } else {
          localStorage.removeItem('os_token');
          router.push('/admin'); 
        }
      } catch (error) {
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
              Welcome back, <span className="text-blue-400">{userData?.fullName}</span>. 
            </p>
          </div>
          <button onClick={handleLogout} className="px-4 py-1.5 bg-rose-950/40 text-rose-400 text-xs font-semibold rounded-md border border-rose-900/30">
            Terminate Session
          </button>
        </div>
      </div>
    </div>
  );
}