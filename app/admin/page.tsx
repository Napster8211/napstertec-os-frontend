"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminGateway() {
  const router = useRouter();
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [isChecking, setIsChecking] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('os_token');
      if (!token) {
        setIsChecking(false);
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
          // Smart Routing Matrix: Background Token Check
          if (data.user && data.user.role === 'CLIENT') {
            router.push('/portal');
          } else {
            router.push('/admin/dashboard');
          }
        } else {
          localStorage.removeItem('os_token');
          setIsChecking(false);
        }
      } catch (error) {
        setIsChecking(false);
      }
    };
    checkAuth();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoading(true);
    
    try {
      const res = await fetch('https://napstertec-os-backend.onrender.com/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      
      const data = await res.json();
      
      if (res.ok && data.token) {
        localStorage.setItem('os_token', data.token);
        
        // Smart Routing Matrix: Active Login
        if (data.role === 'CLIENT') {
          router.push('/portal');
        } else {
          router.push('/admin/dashboard');
        }
      } else {
        setLoginError(data.error || 'Login failed.');
        setIsLoading(false);
      }
    } catch (error) {
      setLoginError('Server connection failed.');
      setIsLoading(false);
    }
  };

  if (isChecking) return <div className="min-h-screen bg-[#020617]" />;

  return (
    <main className="min-h-screen bg-[#020617] flex flex-col justify-center items-center px-6 relative z-50">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none" />
      
      <div className="bg-slate-900 border border-slate-800 p-10 rounded-2xl shadow-2xl z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded bg-blue-600/10 border border-blue-500/20 flex items-center justify-center mx-auto mb-4">
            <span className="text-blue-500 font-bold tracking-tighter text-xl">NT</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">OS Command</h1>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Secure Email</label>
            <input 
              required 
              type="email" 
              disabled={isLoading} 
              value={loginForm.email} 
              onChange={(e) => setLoginForm({...loginForm, email: e.target.value})} 
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Passcode</label>
            <input 
              required 
              type="password" 
              disabled={isLoading} 
              value={loginForm.password} 
              onChange={(e) => setLoginForm({...loginForm, password: e.target.value})} 
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500" 
            />
          </div>
          {loginError && <p className="text-red-400 text-sm text-center font-medium">{loginError}</p>}
          <button type="submit" disabled={isLoading} className="w-full py-4 bg-blue-600 hover:bg-blue-500 transition-colors text-white font-bold rounded-lg shadow-[0_0_15px_rgba(59,130,246,0.3)]">
            {isLoading ? "Waking Cloud Engine..." : "Initialize Uplink"}
          </button>
        </form>
      </div>
    </main>
  );
}