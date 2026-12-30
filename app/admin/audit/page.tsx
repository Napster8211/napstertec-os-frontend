"use client";

import { useEffect, useState } from 'react';
import { FileText, RefreshCw, ShieldCheck } from 'lucide-react';
import { apiClient } from '../../../services/apiClient';
import { toast } from 'sonner';

type AuditLog = {
  id: string;
  action: string;
  metadata?: Record<string, unknown> | null;
  timestamp: string;
  user?: { fullName: string; email: string; role: string } | null;
};

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await apiClient('/audit');
      setLogs(data.logs || []);
    } catch (error: any) {
      toast.error('Audit ledger unavailable', { description: error.message || 'Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadLogs(); }, []);

  return (
    <div className="min-h-screen bg-[#020617] p-4 text-slate-100 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-screen-2xl space-y-8">
        <header className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-400"><ShieldCheck size={14} /> Security system</p>
            <h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold text-white sm:text-3xl"><FileText className="text-blue-500" size={28} /> Audit Logs</h1>
            <p className="mt-2 text-sm text-slate-400">Review sensitive actions and unauthorized access attempts across NapsterTec OS.</p>
          </div>
          <button onClick={loadLogs} className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm font-bold text-slate-200 hover:border-blue-500 hover:text-white"><RefreshCw size={15} /> Refresh</button>
        </header>

        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/40">
          {loading ? <div className="p-10 text-center text-sm text-slate-500">Loading security events…</div> : logs.length === 0 ? <div className="p-10 text-center text-sm text-slate-500">No audit events recorded yet.</div> : <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Action</th><th className="px-5 py-4">Actor</th><th className="px-5 py-4">Time</th><th className="px-5 py-4">Metadata</th></tr></thead><tbody className="divide-y divide-slate-800/70">{logs.map((log) => <tr key={log.id} className="hover:bg-slate-800/20"><td className="px-5 py-4 font-mono text-xs text-blue-300">{log.action}</td><td className="px-5 py-4 text-slate-300">{log.user?.fullName || 'System'}<span className="mt-1 block text-xs text-slate-500">{log.user?.role || 'Automated event'}</span></td><td className="px-5 py-4 text-slate-400">{new Date(log.timestamp).toLocaleString()}</td><td className="max-w-xs truncate px-5 py-4 font-mono text-xs text-slate-500">{log.metadata ? JSON.stringify(log.metadata) : '—'}</td></tr>)}</tbody></table></div>}
        </div>
      </div>
    </div>
  );
}
