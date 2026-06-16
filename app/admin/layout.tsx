"use client";

import Sidebar from '../../components/admin/Sidebar';
import { Toaster } from 'sonner';
import { usePathname } from 'next/navigation';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // 1. Bypass layout for the Login Gateway
  if (pathname === '/admin') {
    return (
      <>
        {children}
        <Toaster theme="dark" position="top-right" />
      </>
    );
  }

  // 2. Render the full OS Command Shell for all inside pages
  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex">
      {/* The Fixed Enterprise Sidebar */}
      <Sidebar />

      {/* The Main Application Canvas */}
      <main className="flex-1 ml-64 flex flex-col min-h-screen relative overflow-hidden">
        {/* Subtle Background Glow */}
        <div className="absolute top-0 right-0 w-[800px] h-[600px] bg-blue-600/5 blur-[120px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/3" />
        
        {/* Dynamic Page Content Area */}
        <div className="flex-1 overflow-y-auto p-8 lg:p-12 z-10">
          {children}
        </div>
      </main>

      {/* Global Notification System */}
      <Toaster 
        theme="dark" 
        position="top-right"
        toastOptions={{
          style: {
            background: '#0f172a', // slate-900
            border: '1px solid #1e293b', // slate-800
            color: '#f1f5f9',
          },
          className: 'backdrop-blur-md font-sans tracking-tight',
        }}
      />
    </div>
  );
}