import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { UserCircle2, ShieldCheck, Database, BrainCircuit, Sparkles, Building, Mail, CheckCircle2 } from 'lucide-react';

export default function Profile() {
  const { user } = useAuth();
  const [healthStatus, setHealthStatus] = useState(null);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await api.get('/health');
        setHealthStatus(res.data);
      } catch (err) {
        console.error('Health check failed:', err);
      }
    };
    checkHealth();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white font-['Outfit'] flex items-center gap-3">
          <UserCircle2 className="w-8 h-8 text-indigo-400" />
          Recruiter Profile & System Readiness
        </h1>
        <p className="text-sm text-slate-400 mt-1">Manage user preferences and view Decision Engine integration health.</p>
      </div>

      {/* Recruiter Details Card */}
      <div className="glass-panel p-8 rounded-3xl space-y-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-400 p-0.5 shadow-xl">
            <div className="w-full h-full rounded-[14px] bg-[#121824] flex items-center justify-center text-2xl font-black text-white">
              {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-white">{user?.full_name || 'SmartHire Recruiter'}</h2>
            <p className="text-xs text-indigo-400 font-semibold mt-0.5">{user?.role || 'Head of Talent Acquisition'}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
            <Mail className="w-5 h-5 text-slate-400" />
            <div>
              <span className="block text-[10px] text-slate-500 uppercase font-bold">Email Address</span>
              <span className="text-sm font-semibold text-white">{user?.email || 'recruiter@smarthire.ai'}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
            <Building className="w-5 h-5 text-slate-400" />
            <div>
              <span className="block text-[10px] text-slate-500 uppercase font-bold">Organization</span>
              <span className="text-sm font-semibold text-white">{user?.company || 'SmartHire Enterprise'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Infrastructure Readiness & Services */}
      <div className="glass-panel p-8 rounded-3xl space-y-4">
        <h3 className="text-lg font-bold text-white font-['Outfit'] flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-400" />
          System Integration Health
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-indigo-400" /> Google Gemini API
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Active
              </span>
            </div>
            <p className="text-xs text-slate-400">Model: Gemini 2.5 Flash Structured Decision Engine</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
                <Database className="w-4 h-4 text-cyan-400" /> Supabase Storage & DB
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                {healthStatus?.services?.supabase || 'Configured'}
              </span>
            </div>
            <p className="text-xs text-slate-400">PostgreSQL Persistence & PDF Resume Store</p>
          </div>
        </div>
      </div>
    </div>
  );
}
