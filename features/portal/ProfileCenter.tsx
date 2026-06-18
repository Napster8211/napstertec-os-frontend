import { useRouter } from 'next/navigation';
import { Settings, ShieldCheck, LogOut } from 'lucide-react';
import { Project, User } from '../../types';

interface ProfileCenterProps {
  project: Project | null;
  user: User | null;
}

export default function ProfileCenter({ project, user }: ProfileCenterProps) {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('os_token');
    router.push('/admin');
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8 max-w-3xl mx-auto animate-in fade-in duration-500">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <Settings size={20} className="text-blue-500"/> Account Configuration
      </h3>
      
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Company Entity</label>
            <input 
              type="text" 
              readOnly 
              value={project?.lead?.companyName || user?.fullName || ''} 
              className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-300 cursor-not-allowed" 
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Primary Executive Contact</label>
            <input 
              type="text" 
              readOnly 
              value={user?.fullName || ''} 
              className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-300 cursor-not-allowed" 
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-400 mb-1">Secure Authorization Email</label>
            <input 
              type="email" 
              readOnly 
              value={user?.email || ''} 
              className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-300 cursor-not-allowed" 
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-400 mb-1">Security Status</label>
            <div className="w-full bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-4 py-3 text-sm text-emerald-400 font-bold flex items-center gap-2">
              <ShieldCheck size={16} /> Verified Enterprise Connection — End-to-End Encrypted
            </div>
          </div>
        </div>
        
        <div className="border-t border-slate-800 pt-6 mt-6">
          <button 
            onClick={handleLogout} 
            className="flex items-center justify-center w-full sm:w-auto gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:text-rose-400 hover:bg-rose-500/20 px-6 py-3 rounded-lg transition-colors font-bold text-sm"
          >
            <LogOut size={16} /> Terminate Secure Session
          </button>
        </div>
      </div>
    </div>
  );
}