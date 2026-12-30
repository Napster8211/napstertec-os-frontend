"use client";

import { Settings, Globe2, Bell, Database } from 'lucide-react';

const settings = [
  { icon: Globe2, title: 'Company profile', description: 'Public company identity, headquarters, phone, and email are currently managed in the marketing pages.' },
  { icon: Bell, title: 'Lead notifications', description: 'New website inquiries are stored in CRM. Email notification delivery should be connected before production launch.' },
  { icon: Database, title: 'Data services', description: 'CRM, projects, and portal records are backed by the NapsterTec API and PostgreSQL database.' },
];

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-[#020617] p-4 text-slate-100 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-screen-2xl space-y-8">
        <header className="border-b border-slate-800 pb-6"><p className="mb-2 text-xs font-bold uppercase tracking-widest text-blue-400">System configuration</p><h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold text-white sm:text-3xl"><Settings className="text-blue-500" size={28} /> Settings</h1><p className="mt-2 text-sm text-slate-400">Review the operational configuration of NapsterTec OS.</p></header>
        <div className="grid gap-5 md:grid-cols-3">{settings.map(({ icon: Icon, title, description }) => <section key={title} className="rounded-xl border border-slate-800 bg-slate-900/40 p-6"><Icon className="mb-5 text-blue-400" size={22} /><h2 className="font-bold text-white">{title}</h2><p className="mt-3 text-sm leading-6 text-slate-400">{description}</p></section>)}</div>
        <section className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-6"><h2 className="font-bold text-amber-200">Production readiness note</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-amber-100/70">Configuration controls will be added here as each setting is connected to a persisted backend preference. For now, this page intentionally exposes status information without presenting controls that do not yet save.</p></section>
      </div>
    </div>
  );
}
