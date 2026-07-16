import React from 'react';
import { BookOpen, RefreshCw, Brain, MessageSquare, ShieldAlert, Award, Database, X, Settings, CreditCard, ShieldCheck, LogOut } from 'lucide-react';

interface SidebarProps {
  currentTab: 'chat' | 'browse' | 'memories' | 'dashboard' | 'billing' | 'admin';
  setTab: (tab: 'chat' | 'browse' | 'memories' | 'dashboard' | 'billing' | 'admin') => void;
  learnedCount: number;
  totalCodesCount: number;
  currentUser: string;
  setCurrentUser: (user: string) => void;
  isSyncing: boolean;
  onManualSync: () => void;
  users?: { email: string; name: string; role?: string }[];
  isOpen?: boolean;
  onClose?: () => void;
  userEmail?: string;
  userPlan?: string;
  isAdmin?: boolean;
  onSignOut?: () => void;
  onRequestLogin?: () => void;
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
  userEmail,
  userPlan = 'Free',
  isAdmin = false,
  onSignOut,
  onRequestLogin,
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
              CODEWISE <span className="text-[#4299E1] font-mono text-[10px] bg-[#1E3A5F] px-1 py-0.5 rounded">AI</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono tracking-wider">MEP & FIRE CODES • SECURE SAAS</p>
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

        {/* SaaS Core Navigation */}
        <div className="space-y-1.5">
          <div className="px-3 mb-2">
            <span className="text-[9px] font-bold text-slate-400 uppercase font-mono tracking-widest">SaaS WORKSPACE</span>
          </div>
          <nav className="space-y-1">
            <button
              id="nav-dashboard-btn"
              onClick={() => setTab('dashboard')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded text-xs font-medium transition-all font-mono border ${
                currentTab === 'dashboard'
                  ? 'bg-[#1E3A5F] text-[#E2E8F0] border-[#3182CE]'
                  : 'text-slate-300 border-transparent hover:bg-[#132C4F] hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Settings className="w-3.5 h-3.5 text-blue-400" />
                <span>USER DASHBOARD</span>
              </div>
            </button>

            <button
              id="nav-billing-btn"
              onClick={() => setTab('billing')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded text-xs font-medium transition-all font-mono border ${
                currentTab === 'billing'
                  ? 'bg-[#1E3A5F] text-[#E2E8F0] border-[#3182CE]'
                  : 'text-slate-300 border-transparent hover:bg-[#132C4F] hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CreditCard className="w-3.5 h-3.5 text-indigo-400" />
                <span>BILLING & PREMIUM</span>
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#112240] text-blue-400 font-mono border border-blue-900/40">
                {userPlan?.toUpperCase() || 'FREE'}
              </span>
            </button>

            {isAdmin && (
              <button
                id="nav-admin-btn"
                onClick={() => setTab('admin')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded text-xs font-medium transition-all font-mono border ${
                  currentTab === 'admin'
                    ? 'bg-[#1E3A5F] text-[#E2E8F0] border-[#3182CE]'
                    : 'text-slate-300 border-transparent hover:bg-[#132C4F] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>ADMIN OPERATIONS</span>
                </div>
              </button>
            )}
          </nav>
        </div>

        {/* Contributor Profile Switcher (Fallback Mode) */}
        {!userEmail && (
          <div className="p-4 rounded border border-[#1E3A5F] bg-[#08162B]/80 space-y-3 font-mono">
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                LOCAL PRESET SWITCHER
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
          </div>
        )}

        {/* Sync Controls */}
        <div className="p-4 bg-[#112240] border-b border-[#1E3A5F]">
          <button
            onClick={onManualSync}
            disabled={isSyncing}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded text-xs font-bold text-blue-100 bg-[#2B6CB0] hover:bg-[#3182CE] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'SYNCING CLOUD...' : 'FORCE CLOUD SYNC'}</span>
          </button>
          <p className="text-center text-[9px] text-slate-500 mt-2 font-mono">
            Requires active Network state.
          </p>
        </div>
      </div>

      {/* Footnote & Sign Out */}
      <div className="p-4 border-t border-[#1E3A5F] space-y-3 font-mono bg-[#08162B] flex-shrink-0">
        {userEmail ? (
          onSignOut && (
            <button
              onClick={onSignOut}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded text-xs font-bold text-rose-300 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/40 hover:text-rose-200 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>SIGN OUT SECURELY</span>
            </button>
          )
        ) : (
          <button
            onClick={onRequestLogin}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 border border-blue-500 transition-all cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>LOGIN / SIGN UP</span>
          </button>
        )}
        <div className="text-center text-[9px] text-slate-500">
          CODEWISE SAAS • v1.2-STABLE
        </div>
      </div>
    </aside>
  );
}
