import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrainCircuit, Upload, Sparkles, LogOut, User } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-[#0A0D14]/80 backdrop-blur-xl border-b border-slate-800/80 px-6 py-3.5 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            <BrainCircuit className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="font-extrabold text-xl tracking-tight text-white font-['Outfit']">
              SmartHire <span className="gradient-text font-black">DI</span>
            </span>
            <span className="block text-[10px] text-cyan-400 font-semibold tracking-wider uppercase">Decision Intelligence</span>
          </div>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        {/* System Readiness Pill */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          <span>Gemini 2.5 Flash Engine Active</span>
        </div>

        <Link
          to="/upload"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-xs shadow-md shadow-indigo-500/20 hover:opacity-95 transition-all hover:shadow-indigo-500/30"
        >
          <Upload className="w-4 h-4" />
          Upload Resume
        </Link>

        {/* User Dropdown */}
        <div className="flex items-center gap-3 pl-3 border-l border-slate-800">
          <div className="flex flex-col text-right hidden sm:block">
            <span className="text-xs font-bold text-slate-200">{user?.full_name || 'Recruiter'}</span>
            <span className="text-[10px] text-slate-400 font-medium">{user?.company || 'Enterprise'}</span>
          </div>

          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 p-0.5 shadow-inner">
            <div className="w-full h-full rounded-full bg-[#121824] flex items-center justify-center text-xs font-extrabold text-indigo-300">
              {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'A'}
            </div>
          </div>

          <button
            onClick={logout}
            title="Sign Out"
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
