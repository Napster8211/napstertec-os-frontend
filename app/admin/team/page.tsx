"use client";

import { useEffect, useState } from 'react';
import { ShieldCheck, UserPlus, MoreVertical, Mail } from 'lucide-react';
import { toast } from 'sonner';

export default function TeamMatrix() {
  const [team, setTeam] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTeam = async () => {
      const token = localStorage.getItem('os_token');
      if (!token) return;

      try {
        const res = await fetch('https://napstertec-os-backend.onrender.com/api/team', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        const data = await res.json();

        if (res.ok) {
          setTeam(data.team);
        } else {
          toast.error("Security Override", { description: data.error });
        }
      } catch (error) {
        toast.error("Network Error", { description: "Failed to connect to the cloud engine." });
      } finally {
        setIsLoading(false);
      }
    };

    fetchTeam();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex justify-between items-end pb-6 border-b border-slate-800/60">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <ShieldCheck className="text-blue-500" size={32} />
            Team & Access Matrix
          </h1>
          <p className="text-slate-400 mt-2 text-sm max-w-2xl">
            Manage system clearance, role assignments, and granular module permissions for all NapsterTec personnel.
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)]">
          <UserPlus size={16} />
          Provision New User
        </button>
      </div>

      {/* Data Table */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl overflow-hidden backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-950/50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-800/80">
              <tr>
                <th className="px-6 py-4">Personnel</th>
                <th className="px-6 py-4">Security Role</th>
                <th className="px-6 py-4">System Status</th>
                <th className="px-6 py-4">Provisioned</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {team.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    No personnel records found in the database.
                  </td>
                </tr>
              ) : (
                team.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-800/20 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-slate-200 font-medium">{user.fullName}</span>
                        <span className="text-slate-500 text-xs flex items-center gap-1 mt-0.5">
                          <Mail size={12} /> {user.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {user.role.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {user.isActive ? (
                        <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          ACTIVE
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-rose-400 text-xs font-medium">
                          <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                          SUSPENDED
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs font-mono">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 text-slate-500 hover:text-white transition-colors rounded-lg hover:bg-slate-800">
                        <MoreVertical size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}