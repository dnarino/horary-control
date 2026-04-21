import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Menu } from 'lucide-react';

export function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-brand-light flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-20 flex items-center justify-between bg-slate-900 px-4 py-3 shadow-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-accent rounded-lg flex items-center justify-center">
            <span className="text-slate-900 font-bold text-lg">H</span>
          </div>
          <span className="text-white font-bold text-xl tracking-tight">horary</span>
        </div>
        <button 
          onClick={() => setSidebarOpen(true)} 
          className="text-slate-300 hover:text-white p-2 rounded-lg bg-slate-800"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-1 lg:ml-64 p-4 md:p-8 w-full max-w-[100vw]">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
