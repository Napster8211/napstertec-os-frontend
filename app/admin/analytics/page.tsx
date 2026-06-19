"use client";

import { Activity, TrendingUp, Users, FolderGit2, BarChart3, LineChart, PieChart } from 'lucide-react';

export default function AnalyticsCenter() {
  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-6 lg:p-8 relative overflow-hidden">
      <div className="absolute top-0 right-1/4 w-[800px] h-[500px] bg-purple-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/60 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              <Activity className="text-purple-500" size={28} />
              Analytics & Reporting
            </h1>
            <p className="text-slate-400 mt-2 text-sm">Enterprise performance metrics and revenue tracking.</p>
          </div>
          <select className="bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-white focus:border-purple-500 outline-none">
            <option>Last 30 Days</option>
            <option>This Quarter</option>
            <option>Year to Date</option>
          </select>
        </div>

        {/* Top Level Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'Total Revenue Recognized', value: 'GHS 142,500', icon: TrendingUp, color: 'text-emerald-500' },
            { title: 'Client Acquisition Cost (CAC)', value: 'GHS 850', icon: Users, color: 'text-blue-500' },
            { title: 'Avg. Project Delivery Time', value: '45 Days', icon: FolderGit2, color: 'text-purple-500' }
          ].map((metric, i) => (
            <div key={i} className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
              <div className="flex justify-between items-start mb-4">
                <p className="text-sm font-bold text-slate-400">{metric.title}</p>
                <metric.icon size={20} className={metric.color} />
              </div>
              <p className="text-3xl font-bold text-white">{metric.value}</p>
            </div>
          ))}
        </div>

        {/* Data Visualization Placeholders */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 h-80 flex flex-col">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <LineChart size={16} className="text-blue-500" /> Revenue Forecast
            </h3>
            <div className="flex-1 border-2 border-dashed border-slate-800 rounded-xl flex items-center justify-center text-slate-500 text-sm">
              [Chart.js Line Graph Injection Point]
            </div>
          </div>
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 h-80 flex flex-col">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <BarChart3 size={16} className="text-purple-500" /> Lead Sources
            </h3>
            <div className="flex-1 border-2 border-dashed border-slate-800 rounded-xl flex items-center justify-center text-slate-500 text-sm">
              [Chart.js Bar Graph Injection Point]
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}