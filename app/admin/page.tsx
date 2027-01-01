"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '../../services/apiClient';

export default function AdminGateway() {
  const router = useRouter();
  const [step, setStep] = useState<'credentials' | 'verify'>('credentials');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [challengeId, setChallengeId] = useState('');
  const [code, setCode] = useState('');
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
        // UPGRADED: Using our universal API interceptor
        const data = await apiClient('/auth/me');
        
        // Smart Routing Matrix: Background Token Check
        if (data.user && data.user.role === 'CLIENT') {
          router.push('/portal');
        } else {
          router.push('/admin/dashboard');
        }
      } catch (error) {
        // apiClient automatically handles the 401 token wipe, but we stop the loading state
        setIsChecking(false);
      }
    };
    checkAuth();
  }, [router]);

  const finishSignIn = (data: any) => {
    if (data.token) {
      localStorage.setItem('os_token', data.token);

      // Smart Routing Matrix: Active Login
      if (data.role === 'CLIENT') {
        router.push('/portal');
      } else {
        router.push('/admin/dashboard');
      }
    } else {
      setLoginError('Authentication failed. No token received.');
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoading(true);
    
    try {
      // UPGRADED: Using apiClient cleans up headers, stringifying, and error handling
      const data = await apiClient('/auth/login', {
        method: 'POST',
        data: loginForm
      });

      if (data?.requires2fa) {
        if (data.challengeId) {
          setChallengeId(data.challengeId);
          setCode('');
          setStep('verify');
          setIsLoading(false);
        } else {
          setLoginError('Authentication failed. No challenge received.');
          setIsLoading(false);
        }
        return;
      }

      finishSignIn(data);
    } catch (error: any) {
      setLoginError(error.message || 'Server connection failed.');
      setIsLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (code.length !== 6) {
      setLoginError('Enter the 6 digit code from your email.');
      return;
    }

    setIsLoading(true);

    try {
      const data = await apiClient('/auth/login/verify', {
        method: 'POST',
        data: { challengeId, code }
      });

      finishSignIn(data);
    } catch (error: any) {
      setLoginError(error.message || 'Server connection failed.');
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    setStep('credentials');
    setChallengeId('');
    setCode('');
    setLoginError('');
    setIsLoading(false);
  };

  if (isChecking) return <div className="min-h-screen bg-[#020617]" />;

  return (
    <main className="min-h-screen bg-[#020617] flex flex-col justify-center items-center px-4 sm:px-6 relative z-50 overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none" />
      
      <div className="bg-slate-900 border border-slate-800 p-6 sm:p-10 rounded-2xl shadow-2xl z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded bg-blue-600/10 border border-blue-500/20 flex items-center justify-center mx-auto mb-4">
            <span className="text-blue-500 font-bold tracking-tighter text-xl">NT</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">OS Command</h1>
        </div>

        {step === 'credentials' ? (
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Secure Email</label>
              <input 
                required 
                type="email" 
                disabled={isLoading} 
                value={loginForm.email} 
                onChange={(e) => setLoginForm({...loginForm, email: e.target.value})} 
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors" 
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
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors" 
              />
            </div>
            {loginError && <p className="text-red-400 text-sm text-center font-medium">{loginError}</p>}
            <button type="submit" disabled={isLoading} className="w-full py-4 bg-blue-600 hover:bg-blue-500 transition-colors text-white font-bold rounded-lg shadow-[0_0_15px_rgba(59,130,246,0.3)]">
              {isLoading ? "Waking Cloud Engine..." : "Initialize Uplink"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="space-y-6">
            <p className="text-sm text-slate-400 text-center">
              A 6 digit code was sent to your account email. It lasts 10 minutes.
            </p>
            <div>
              <label htmlFor="verification-code" className="block text-sm font-medium text-slate-400 mb-2">Verification Code</label>
              <input
                id="verification-code"
                required
                autoFocus
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                disabled={isLoading}
                placeholder="000000"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white text-center text-xl tracking-[0.4em] placeholder:text-slate-700 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            {loginError && <p className="text-red-400 text-sm text-center font-medium">{loginError}</p>}
            <button type="submit" disabled={isLoading} className="w-full py-4 bg-blue-600 hover:bg-blue-500 transition-colors text-white font-bold rounded-lg shadow-[0_0_15px_rgba(59,130,246,0.3)]">
              {isLoading ? "Verifying..." : "Verify Code"}
            </button>
            <button type="button" disabled={isLoading} onClick={handleBack} className="w-full py-3 border border-slate-800 hover:border-slate-600 transition-colors text-slate-300 font-medium rounded-lg">
              Back
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
