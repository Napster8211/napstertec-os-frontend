"use client";

import { CreditCard } from 'lucide-react';

export default function InvoicesModule() {
  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="border-b border-slate-800/60 pb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex flex-wrap items-center gap-3">
            <CreditCard className="text-emerald-500" size={28} />
            Financial Center
          </h1>
          <p className="text-slate-400 mt-2 text-sm">Manage enterprise billing, tracking, and revenue collection.</p>
        </div>
        
        <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed border-slate-800 rounded-2xl text-slate-500">
          <CreditCard size={48} className="mb-4 opacity-20" />
          <p className="text-sm font-medium">Billing and Invoicing module is being architected.</p>
        </div>
      </div>
    </div>
  );
}