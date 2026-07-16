import React from 'react';
import { BookOpen, RefreshCw, Brain, MessageSquare, ShieldAlert, Award, Database, X, Settings, CreditCard, ShieldCheck, LogOut, Sun, Moon } from 'lucide-react';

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
  theme: 'light' | 'dark';
  toggleTheme: () => void;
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
  theme,
  toggleTheme,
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
      className={`fixed inset-y-0 left-0 z-50 bg-slate-50 dark:bg-[#0A0A0A] text-slate-700 dark:text-slate-300 flex flex-col transition-all duration-300 ease-in-out lg:static border-r border-slate-200 dark:border-[#1F1F1F] ${
        isOpen 
          ? 'translate-x-0 w-64 opacity-100' 
          : '-translate-x-full lg:translate-x-0 lg:w-64 lg:opacity-100 lg:pointer-events-auto pointer-events-none'
      }`}
    >
      {/* App Branding */}
      <div className="p-6 flex items-center justify-between min-w-[280px]">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg text-white flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-tight text-white flex items-center gap-1">
              CODEWISE <span className="text-indigo-400 font-mono text-[10px]">AI</span>
            </h1>
          </div>
        </div>
        
        {/* Close Button */}
        {onClose && (
          <button 
            onClick={onClose}
            className="p-1 rounded text-slate-500 hover:text-white hover:bg-[#1F1F1F] transition-colors cursor-pointer lg:hidden"
            title="Close Menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Scrollable Container for Navigation & Custom components */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 min-h-0 min-w-[280px]">
        {/* Navigation */}
        <div className="space-y-1.5">
          <nav className="space-y-0.5">
            <button
              id="nav-chat-btn"
              onClick={() => setTab('chat')}
              className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                currentTab === 'chat'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Chat</span>
            </button>

            <button
              id="nav-browse-btn"
              onClick={() => setTab('browse')}
              className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                currentTab === 'browse'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>Standards</span>
            </button>

            <button
              id="nav-memories-btn"
              onClick={() => setTab('memories')}
              className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                currentTab === 'memories'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <Brain className="w-4 h-4" />
              <span>Learning</span>
            </button>
          </nav>
        </div>

        {/* SaaS Core Navigation */}
        <div className="space-y-1.5 border-t border-slate-800 pt-4">
          <nav className="space-y-0.5">
            <button
              id="nav-dashboard-btn"
              onClick={() => setTab('dashboard')}
              className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                currentTab === 'dashboard'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              id="nav-billing-btn"
              onClick={() => setTab('billing')}
              className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                currentTab === 'billing'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Billing</span>
            </button>
          </nav>
        </div>

        {/* Sync Controls */}
        <div className="pt-4 border-t border-slate-800">
          <button
            onClick={onManualSync}
            disabled={isSyncing}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-all disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Data'}</span>
          </button>
        </div>
      </div>

      {/* Footnote & Sign Out */}
      <div className="p-4 border-t border-[#1F1F1F] space-y-3 bg-[#0A0A0A]">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-[#1F1F1F] transition-all cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
        {userEmail ? (
          onSignOut && (
            <button
              onClick={onSignOut}
              className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-[#1F1F1F] transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          )
        ) : (
          <button
            onClick={onRequestLogin}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-all cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Login</span>
          </button>
        )}
      </div>
    </aside>
  );
}
