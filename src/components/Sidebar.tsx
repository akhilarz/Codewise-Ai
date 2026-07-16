import React from 'react';
import { BookOpen, Brain, MessageSquare, ShieldAlert, Award, Database, X } from 'lucide-react';

interface SidebarProps {
  currentTab: 'chat' | 'browse' | 'memories';
  setTab: (tab: 'chat' | 'browse' | 'memories') => void;
  learnedCount: number;
  totalCodesCount: number;
  currentUser: string;
  setCurrentUser: (user: string) => void;
  isSyncing: boolean;
  onManualSync: () => void;
  users?: { email: string; name: string; role?: string }[];
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ 
  currentTab, 
  setTab, 
  learnedCount, 
  totalCodesCount, 
  currentUser, 
  setCurrentUser,
  isSyncing,
  onManualSync,
  isOpen = false,
  onClose,
  users = [
    { email: "analyst.1@civiccode.ai", name: "Saudi Build Analyst", role: "Lead Analyst" },
    { email: "inspector.2@civiccode.ai", name: "NFPA Fire Inspector", role: "Fire Inspector" },
    { email: "auditor.3@civiccode.ai", name: "Riyadh Municipal Auditor", role: "Auditor" },
    { email: "expert.4@civiccode.ai", name: "UPC Plumbing Expert", role: "Plumbing Expert" }
  ]
}: SidebarProps) {
  return (
    <aside 
      id="app-sidebar" 
      className={`fixed inset-y-0 left-0 z-50 bg-[#0B1E36] text-slate-100 flex flex-col transition-all duration-300 lg:static border-r border-[#1E3A5F] ${
        isOpen 
          ? 'translate-x-0 w-80 opacity-100' 
          : '-translate-x-full lg:translate-x-0 lg:w-80 lg:opacity-100 pointer-events-auto overflow-hidden'
      }`}
    >
      {/* App Branding */}
      <div className="p-6 border-b border-[#1E3A5F] bg-[#08162B] flex items-center justify-between min-w-[280px]">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#2B6CB0] border border-[#4299E1]/30 rounded text-white shadow-inner flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display font-bold text-sm leading-tight tracking-tight text-white flex items-center gap-1">
              CIVICCODE <span className="text-[#4299E1] font-mono text-[10px] bg-[#1E3A5F] px-1 py-0.5 rounded">AI</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono tracking-wider">MEP & FIRE CODES • SECURE</p>
          </div>
        </div>
        
        {/* Close Button */}
        {onClose && (
          <button 
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#1E3A5F] transition-colors cursor-pointer lg:hidden"
            title="Close Menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Scrollable Container for Navigation & Custom components */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 min-h-0 min-w-[280px] bg-tech-grid-dark">
        {/* Navigation */}
        <div className="space-y-1.5">
          <div className="px-3 mb-2">
            <span className="text-[9px] font-bold text-slate-400 uppercase font-mono tracking-widest">SYSTEM MODULES</span>
          </div>
          <nav className="space-y-1">
            <button
              id="nav-chat-btn"
              onClick={() => setTab('chat')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded text-xs font-medium transition-all font-mono border ${
                currentTab === 'chat'
                  ? 'bg-[#1E3A5F] text-[#E2E8F0] border-[#3182CE]'
                  : 'text-slate-300 border-transparent hover:bg-[#132C4F] hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-3.5 h-3.5 text-[#4299E1]" />
                <span>AI ASSISTANT CHAT</span>
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#08162B] text-emerald-400 font-mono border border-emerald-950">
                LIVE
              </span>
            </button>

            <button
              id="nav-browse-btn"
              onClick={() => setTab('browse')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded text-xs font-medium transition-all font-mono border ${
                currentTab === 'browse'
                  ? 'bg-[#1E3A5F] text-[#E2E8F0] border-[#3182CE]'
                  : 'text-slate-300 border-transparent hover:bg-[#132C4F] hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Database className="w-3.5 h-3.5 text-[#4299E1]" />
                <span>STANDARDS DATABASE</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#08162B] text-slate-300 font-mono border border-slate-800">
                {totalCodesCount}
              </span>
            </button>

            <button
              id="nav-memories-btn"
              onClick={() => setTab('memories')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded text-xs font-medium transition-all font-mono border ${
                currentTab === 'memories'
                  ? 'bg-[#1E3A5F] text-[#E2E8F0] border-[#3182CE]'
                  : 'text-slate-300 border-transparent hover:bg-[#132C4F] hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Brain className="w-3.5 h-3.5 text-emerald-400" />
                <span>SELF-LEARNING BANK</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-300 font-mono border border-emerald-800/30">
                {learnedCount}
              </span>
            </button>
          </nav>
        </div>

        {/* Contributor Profile Switcher */}
        <div className="p-4 rounded border border-[#1E3A5F] bg-[#08162B]/80 space-y-3 font-mono">
          <div>
            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
              ACTIVE CONTRIBUTOR PROFILE
            </label>
            <select
              value={currentUser}
              onChange={(e) => setCurrentUser(e.target.value)}
              className="w-full bg-[#112240] border border-[#1E3A5F] hover:border-[#3182CE] rounded p-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              {users.map((u) => (
                <option key={u.email} value={u.email}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2 pt-2 border-t border-[#1E3A5F]/60">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-400 font-mono flex items-center gap-1.5">
                <span className={`inline-block w-1.5 h-1.5 rounded-full ${isSyncing ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`}></span>
                {isSyncing ? 'Syncing...' : 'Cloud Connected'}
              </span>
              <button
                onClick={onManualSync}
                disabled={isSyncing}
                className="text-[9px] bg-[#2B6CB0] hover:bg-[#3182CE] text-white font-bold px-2 py-1 rounded transition-all cursor-pointer disabled:opacity-50"
              >
                Sync Now
              </button>
            </div>
          </div>
        </div>

        {/* Expert Review Level Seal / Status indicator */}
        <div className="p-4 bg-[#08162B]/50 rounded border border-[#1E3A5F] flex flex-col gap-3 font-mono">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-emerald-500/10 rounded border border-emerald-500/20 text-emerald-400">
              <Award className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-bold text-slate-200">FEEDBACK TUNED</span>
          </div>
          
          <div className="space-y-1">
            <div className="flex justify-between text-[9px] text-slate-400">
              <span>SYSTEM ADAPTIVITY</span>
              <span>{(learnedCount * 10) + 10}% ACCURACY</span>
            </div>
            <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-400 h-full transition-all duration-500 rounded-full" 
                style={{ width: `${Math.min(100, Math.max(15, learnedCount * 15 + 15))}%` }}
              />
            </div>
          </div>

          <p className="text-[10px] text-slate-400 leading-normal">
            Every review, teach override, or rating dynamically shapes references context, overriding general rules with engineering authority.
          </p>
        </div>
      </div>

      {/* Footnote */}
      <div className="p-4 border-t border-[#1E3A5F] text-center text-[10px] text-slate-500 font-mono bg-[#08162B]">
        CIVICCODE SYSTEM • v1.2-STABLE
      </div>
    </aside>
  );
}
