"use client";

import { useEffect, useState } from 'react';
import { Settings, Server, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '../../../services/authService';
import { API_BASE_URL } from '../../../services/apiClient';
import { getRoleLabel } from '../../../lib/roles';
import { User } from '../../../types';
import appPackage from '../../../package.json';

const environmentName = process.env.NODE_ENV === 'production' ? 'Production' : 'Development';
const appVersion = typeof appPackage.version === 'string' ? appPackage.version : '';

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    authService
      .getCurrentUser()
      .then(fetched => {
        if (!cancelled) setUser(fetched);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message = error instanceof Error ? error.message : 'Please try again.';
        toast.error('Could not load your profile', { description: message });
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#020617] p-4 text-slate-100 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-screen-2xl space-y-8">
        <header className="border-b border-slate-800 pb-6">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-blue-400">System configuration</p>
          <h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold text-white sm:text-3xl">
            <Settings className="text-blue-500" size={28} /> Settings
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Account and workspace details for this admin session.
          </p>
        </header>

        <div className="grid gap-5 md:grid-cols-2">
          <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 min-w-0">
            <UserRound className="mb-5 text-blue-400" size={22} />
            <h2 className="font-bold text-white">Signed-in account</h2>
            <dl className="mt-5 space-y-4">
              <div className="min-w-0">
                <dt className="text-xs uppercase tracking-wider text-slate-500">Name</dt>
                <dd className="mt-1 text-slate-200 break-words">{user?.fullName || (isLoading ? 'Loading…' : 'Unavailable')}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs uppercase tracking-wider text-slate-500">Email</dt>
                <dd className="mt-1 text-slate-200 break-all">{user?.email || (isLoading ? 'Loading…' : 'Unavailable')}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs uppercase tracking-wider text-slate-500">Role</dt>
                <dd className="mt-1 text-slate-200">
                  {user ? (
                    <>
                      <span className="block font-medium">{getRoleLabel(user.role)}</span>
                      <span className="mt-0.5 block font-mono text-xs text-blue-300 break-all">{user.role}</span>
                    </>
                  ) : isLoading ? (
                    'Loading…'
                  ) : (
                    'Unavailable'
                  )}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 min-w-0">
            <Server className="mb-5 text-emerald-400" size={22} />
            <h2 className="font-bold text-white">Workspace</h2>
            <dl className="mt-5 space-y-4">
              <div className="min-w-0">
                <dt className="text-xs uppercase tracking-wider text-slate-500">API base URL</dt>
                <dd className="mt-1 font-mono text-xs text-slate-200 break-all">{API_BASE_URL}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs uppercase tracking-wider text-slate-500">Environment</dt>
                <dd className="mt-1 text-slate-200">{environmentName}</dd>
              </div>
              {appVersion && (
                <div className="min-w-0">
                  <dt className="text-xs uppercase tracking-wider text-slate-500">App version</dt>
                  <dd className="mt-1 font-mono text-xs text-slate-200">{appVersion}</dd>
                </div>
              )}
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
