"use client";

import { Briefcase, Search, Plus, FileText, Download, Building2, Calendar } from 'lucide-react';

export default function ContractsModule() {
  const contracts = [
    { id: 'CTR-001', client: 'Tacorabama Restaurant', type: 'Master Services Agreement', status: 'SIGNED', date: '2026-05-10', value: 'GHS 15,000' },
    { id: 'CTR-002', client: 'Northern Logistics Co.', type: 'Software Development Auth', status: 'PENDING_SIGNATURE', date: '2026-06-15', value: 'GHS 12,500' },
    { id: 'CTR-003', client: 'BizFlow Ghana', type: 'SLA Maintenance Agreement', status: 'DRAFT', date: '2026-06-18', value: 'GHS 5,000/mo' }
  ];

  const getStatusColor = (status: string) => {
    if (status === 'SIGNED') return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (status === 'PENDING_SIGNATURE') return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-4 sm:p-6 lg:p-8 relative">
      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/60 pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex flex-wrap items-center gap-3">
              <Briefcase className="text-blue-500" size={28} /> Legal & Contracts
            </h1>
            <p className="text-slate-400 mt-2 text-sm">Generate, track, and archive client agreements.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
             <div className="relative w-full sm:w-auto">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="text" placeholder="Search contracts..." className="bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white focus:border-blue-500 outline-none w-full sm:w-64" />
            </div>
            <button className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-bold shadow-[0_0_15px_rgba(59,130,246,0.3)]">
              <Plus size={18} /> New Contract
            </button>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl overflow-hidden backdrop-blur-sm">
          <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm text-slate-400">
            <thead className="bg-slate-950/50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-800/80">
              <tr>
                <th className="px-6 py-4">Contract ID & Type</th>
                <th className="px-6 py-4">Entity</th>
                <th className="px-6 py-4">Value</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {contracts.map((c) => (
                <tr key={c.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-200">{c.id}</div>
                    <div className="text-xs flex items-center gap-1 mt-1"><FileText size={12}/> {c.type}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 font-medium text-slate-300"><Building2 size={14}/> {c.client}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-1 mt-1"><Calendar size={12}/> {c.date}</div>
                  </td>
                  <td className="px-6 py-4 font-bold text-emerald-400">{c.value}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold tracking-wider border ${getStatusColor(c.status)}`}>
                      {c.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors">
                      <Download size={16}/>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>

      </div>
    </div>
  );
}