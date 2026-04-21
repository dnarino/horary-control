import React, { useEffect } from 'react';
import { Home, Coffee, FileText, Users, Settings, LogOut, X } from 'lucide-react';
import { cn } from '../../core/utils/cn';
import { useAuth } from '../../core/hooks/useAuth.jsx';

import { NavLink } from 'react-router-dom';

function NavItem({ icon: Icon, label, to, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) => cn(
        "flex items-center gap-4 px-4 py-3 rounded-2xl text-sm font-medium transition-colors",
        isActive 
          ? "bg-slate-800 text-white" 
          : "text-slate-400 hover:text-white hover:bg-slate-800/50"
      )}
    >
      {({ isActive }) => (
        <>
          <Icon className={cn("w-5 h-5", isActive ? "text-brand-accent" : "text-slate-400")} />
          {label}
          {isActive && (
            <div className="ml-auto w-2 h-2 rounded-full bg-brand-accent"></div>
          )}
        </>
      )}
    </NavLink>
  );
}

export function Sidebar({ isOpen, onClose }) {
  const { session, signOut } = useAuth();

  // Prevent background scrolling when sidebar is open on mobile
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden transition-opacity" 
          onClick={onClose}
        />
      )}

      <aside className={cn(
        "w-64 bg-slate-900 h-[100dvh] fixed left-0 top-0 flex flex-col p-6 z-50 transition-transform duration-300 ease-in-out lg:rounded-r-[2rem]",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="flex items-center justify-between mb-10 pl-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-accent rounded-lg flex items-center justify-center">
              <span className="text-slate-900 font-bold text-lg">H</span>
            </div>
            <span className="text-white font-bold text-xl tracking-tight">horary</span>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white p-1">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar">
          <nav className="space-y-2">
            <div className="mb-4">
              <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">My Horary</p>
              <NavItem icon={Home} label="Dashboard" to="/" onClick={onClose} />
              <NavItem icon={Coffee} label="Time Entries" to="/time-entries" onClick={onClose} />
              <NavItem icon={FileText} label="Reports" to="/reports" onClick={onClose} />
            </div>

            {session?.user?.role === 'Admin' && (
              <div className="mb-4 pt-4 border-t border-slate-800">
                <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Admin Control</p>
                <NavItem icon={Users} label="Team Mgmt" to="/admin/team" onClick={onClose} />
                <NavItem icon={FileText} label="Project Workspaces" to="/admin/groups" onClick={onClose} />
                <NavItem icon={FileText} label="Global Reports" to="/admin/reports" onClick={onClose} />
              </div>
            )}
          </nav>
        </div>

        <div className="mt-auto pt-6 border-t border-slate-800 space-y-2 shrink-0">
          <NavItem icon={Settings} label="Settings" to="/settings" onClick={onClose} />
          <button
            onClick={() => { signOut(); onClose(); }}
            className="flex items-center gap-4 px-4 py-3 rounded-2xl text-sm font-medium transition-colors text-red-400 hover:text-white hover:bg-red-500/20 w-full"
          >
            <LogOut className="w-5 h-5 text-red-400" />
            Log Out
          </button>
        </div>
      </aside>
    </>
  );
}
