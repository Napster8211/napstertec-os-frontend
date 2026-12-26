"use client";

import { useState, useEffect } from 'react';
import Sidebar from '../../components/admin/Sidebar'; // Adjust path if needed based on your structure
import { User } from '../../types';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    // Fetch the active session for the RBAC Sidebar Engine
    const token = localStorage.getItem('os_token');
    
    if (token) {
      // Mocking the executive user session for Phase 1 UI.
      // In Phase 2, this will be: const fetchedUser = await authService.getCurrentUser();
      setUser({
        id: 'admin-1',
        email: 'napster@napstertec.com',
        fullName: 'Sayibu',
        role: 'EXECUTIVE_TECHNICAL_DIRECTOR',
        isActive: true
      });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex">
      {/* The Fixed Enterprise Sidebar with RBAC active */}
      {user && <button onClick={() => setMenu(!menu)} className="fixed bottom-4 right-4 z-50 rounded-full bg-blue-600 px-5 py-3 font-bold text-white md:hidden">{menu ? 'Close' : 'Menu'}</button>}
      <div onClick={() => setMenu(false)} className={`${menu ? 'fixed inset-y-0 left-0 z-40 block' : 'hidden'} md:static md:block`}><Sidebar user={user} /></div>

      {/* The Main Application Canvas */}
      <main className="flex-1 min-w-0 flex flex-col min-h-screen relative overflow-hidden">
        {children}
      </main>
    </div>
  );
}