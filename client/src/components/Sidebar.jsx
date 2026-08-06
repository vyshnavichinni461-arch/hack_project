import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Briefcase, FileUp, Sparkles, GitCompare, UserCircle2 } from 'lucide-react';

export default function Sidebar() {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/jobs', label: 'Job Postings', icon: Briefcase },
    { to: '/upload', label: 'Candidate Upload', icon: FileUp },
    { to: '/compare', label: 'Candidate Compare', icon: GitCompare },
    { to: '/profile', label: 'Profile & Config', icon: UserCircle2 },
  ];

  return (
    <aside className="w-64 bg-[#0A0D14]/90 backdrop-blur-md border-r border-slate-800/80 min-h-[calc(100vh-65px)] p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          Decision Engine
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600/90 to-purple-600/90 text-white font-semibold shadow-lg shadow-indigo-500/20 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>

      <div className="glass-panel p-4 rounded-2xl border border-indigo-500/20 space-y-2">
        <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>AI Assist Active</span>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          SmartHire DI continuously evaluates candidate tech fit & risk vectors in real-time.
        </p>
      </div>
    </aside>
  );
}
