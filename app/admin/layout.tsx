"use client";

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { Toaster } from 'sonner';
import Sidebar from '../../components/admin/Sidebar';
import { User } from '../../types';
import { authService } from '../../services/authService';
import { isAdminPathAllowed } from '../../lib/roles';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [menu, setMenu] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMenu(false);
  }, [pathname]);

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
      <Toaster position="top-right" theme="dark" richColors />
      {user && (
        <button
          type="button"
          onClick={() => setMenu(!menu)}
          aria-expanded={menu}
          aria-controls="admin-sidebar"
          aria-label={menu ? 'Close menu' : 'Open menu'}
          className="fixed left-3 top-3 z-[60] flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/95 px-3 py-2 text-sm font-bold text-white shadow-lg backdrop-blur md:hidden"
        >
          {menu ? <X size={18} /> : <Menu size={18} />}
          <span>{menu ? 'Close' : 'Menu'}</span>
        </button>
      )}

      {user && menu && (
        <div
          onClick={() => setMenu(false)}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
        />
      )}

      <div
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-50 transition-transform duration-200 md:static md:z-auto md:translate-x-0 ${
          menu ? 'translate-x-0 visible' : '-translate-x-full invisible pointer-events-none md:visible md:pointer-events-auto'
        }`}
      >
        <Sidebar user={user} onNavigate={() => setMenu(false)} />
      </div>

      <main className="flex-1 min-w-0 flex flex-col min-h-screen relative overflow-hidden pt-16 md:pt-0">
        {canRenderChildren ? children : null}
      </main>
    </div>
  );
}
