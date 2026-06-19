"use client";

import { useState, useEffect } from 'react';
import Sidebar from '../../components/admin/Sidebar'; // Adjust path if needed based on your structure
import { User } from '../../types';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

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
      <Sidebar user={user} />

      {/* The Main Application Canvas */}
      <main className="flex-1 ml-64 flex flex-col min-h-screen relative overflow-hidden">
        {children}
      </main>
    </div>
  );
}