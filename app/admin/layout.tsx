"use client";

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '../../components/admin/Sidebar';
import { User } from '../../types';
import { authService } from '../../services/authService';
import { isAdminPathAllowed } from '../../lib/roles';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [menu, setMenu] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;

    const loadSession = async () => {
      if (pathname === '/admin') {
        setUser(null);
        return;
      }

      const token = localStorage.getItem('os_token');
      if (!token) {
        window.location.href = '/admin';
        return;
      }

      try {
        const fetchedUser = await authService.getCurrentUser();
        if (cancelled) return;
        if (!isAdminPathAllowed(fetchedUser.role, pathname)) {
          setUser(null);
          // Clients belong in the portal; any other blocked role goes to its home screen.
          const fallback = fetchedUser.role === 'CLIENT' ? '/portal' : '/admin/dashboard';
          if (pathname !== fallback) window.location.replace(fallback);
          return;
        }
        setUser(fetchedUser);
      } catch {
        if (!cancelled) setUser(null);
      }
    };

    loadSession();
    return () => { cancelled = true; };
  }, [pathname]);

  const canRenderChildren = pathname === '/admin' || (!!user && isAdminPathAllowed(user.role, pathname));

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex">
      {user && <button onClick={() => setMenu(!menu)} className="fixed bottom-4 right-4 z-50 rounded-full bg-blue-600 px-5 py-3 font-bold text-white md:hidden">{menu ? 'Close' : 'Menu'}</button>}
      <div onClick={() => setMenu(false)} className={`${menu ? 'fixed inset-y-0 left-0 z-40 block' : 'hidden'} md:static md:block`}><Sidebar user={user} /></div>

      <main className="flex-1 min-w-0 flex flex-col min-h-screen relative overflow-hidden">
        {canRenderChildren ? children : null}
      </main>
    </div>
  );
}
