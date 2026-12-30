"use client";

import { useEffect, useState } from 'react';
import { KeyRound, ShieldCheck, UserCheck } from 'lucide-react';
import { authService } from '../../../services/authService';
import { User } from '../../../types';
import { toast } from 'sonner';

export default function SecurityPage() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    authService.getCurrentUser().then(setUser).catch((error: any) => toast.error('Could not load security profile', { description: error.message }));
  }, []);

  return (
    <div className="min-h-screen bg-[#020617] p-4 text-slate-100 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-screen-2xl space-y-8">
        <header className="border-b border-slate-800 pb-6"><p className="mb-2 text-xs font-bold uppercase tracking-widest text-emerald-400">Protection matrix</p><h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold text-white sm:text-3xl"><ShieldCheck className="text-emerald-500" size={28} /> Security Center</h1><p className="mt-2 text-sm text-slate-400">Review account status, access scope, and session protection.</p></header>
        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5"><ShieldCheck className="mb-4 text-emerald-400" size={22} /><h2 className="font-bold text-white">Session protected</h2><p className="mt-2 text-sm text-slate-400">JWT authentication is active for this session.</p></div>
          <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-5"><UserCheck className="mb-4 text-blue-400" size={22} /><h2 className="font-bold text-white">Live account check</h2><p className="mt-2 text-sm text-slate-400">Identity is verified against the backend user record.</p></div>
          <div className="rounded-xl border border-purple-500/20 bg-purple-500/5 p-5"><KeyRound className="mb-4 text-purple-400" size={22} /><h2 className="font-bold text-white">Role scope</h2><p className="mt-2 text-sm text-slate-400">Sensitive actions are limited by the assigned role.</p></div>
        </div>
        <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-6"><h2 className="text-lg font-bold text-white">Current identity</h2><dl className="mt-5 grid gap-5 sm:grid-cols-2"><div><dt className="text-xs uppercase tracking-wider text-slate-500">Name</dt><dd className="mt-1 text-slate-200">{user?.fullName || 'Loading…'}</dd></div><div className="min-w-0"><dt className="text-xs uppercase tracking-wider text-slate-500">Email</dt><dd className="mt-1 text-slate-200 break-all">{user?.email || 'Loading…'}</dd></div><div><dt className="text-xs uppercase tracking-wider text-slate-500">Role</dt><dd className="mt-1 font-mono text-sm text-blue-300">{user?.role || 'Loading…'}</dd></div><div><dt className="text-xs uppercase tracking-wider text-slate-500">Account status</dt><dd className="mt-1 text-emerald-300">{user?.isActive === false ? 'Suspended' : 'Active'}</dd></div></dl></section>
      </div>
    </div>
  );
}
