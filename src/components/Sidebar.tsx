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
    { email: "akhil98955@gmail.com", name: "Akhil (Saudi Build Analyst)", role: "Lead Analyst" },
    { email: "sarah.j@nfpa.org", name: "Sarah Jenkins (NFPA Fire Inspector)", role: "Fire Inspector" },
    { email: "faisal.r@riyadh.gov.sa", name: "Eng. Faisal (Riyadh Municipal Auditor)", role: "Auditor" },
    { email: "marcus.b@upc.org", name: "Marcus Brody (UPC Plumbing Expert)", role: "Plumbing Expert" }
  ]
}: SidebarProps) {
  return (
    <aside 
      id="app-sidebar" 
      className={`fixed inset-y-0 left-0 z-50 bg-slate-900 text-slate-100 flex flex-col transition-all duration-300 lg:static border-slate-800 ${
        isOpen 
          ? 'translate-x-0 w-80 opacity-100 border-r' 
          : '-translate-x-full lg:translate-x-0 lg:w-0 lg:opacity-0 lg:border-r-0 pointer-events-none lg:pointer-events-auto overflow-hidden'
      }`}
    >
      {/* App Branding */}
      <div className="p-6 border-b border-slate-800 flex items-center justify-between min-w-[320px]">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg text-white">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-tight tracking-tight text-white">
              CivicCode Assistant
            </h1>
            <p className="text-xs text-slate-400 font-medium">Standards & Overrides</p>
          </div>
        </div>
        
        {/* Close Button */}
        {onClose && (
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Collapse Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Scrollable Container for Navigation & Custom components to avoid overlays on small heights */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0 scrollbar-thin min-w-[320px]">
        {/* Navigation */}
        <nav className="space-y-1.5">
          <button
            id="nav-chat-btn"
            onClick={() => setTab('chat')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              currentTab === 'chat'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <MessageSquare className="w-4 h-4" />
              <span>Assistant Chat & Search</span>
            </div>
            <span className="text-2xs px-1.5 py-0.5 rounded-full bg-slate-950/40 text-slate-300 font-mono">
              Active
            </span>
          </button>

          <button
            id="nav-browse-btn"
            onClick={() => setTab('browse')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              currentTab === 'browse'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <Database className="w-4 h-4" />
              <span>Standards Database</span>
            </div>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
              {totalCodesCount}
            </span>
          </button>

          <button
            id="nav-memories-btn"
            onClick={() => setTab('memories')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              currentTab === 'memories'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <Brain className="w-4 h-4" />
              <span>Custom Overrides Bank</span>
            </div>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 font-mono border border-emerald-800/30 font-semibold animate-pulse">
              +{learnedCount}
            </span>
          </button>
        </nav>

        {/* Contributor Profile Switcher (Simulating multiple users) */}
        <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/40 space-y-3">
          <div>
            <label className="text-3xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Active Contributor Profile
            </label>
            <select
              value={currentUser}
              onChange={(e) => setCurrentUser(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 hover:border-slate-600 rounded-lg p-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              {users.map((u) => (
                <option key={u.email} value={u.email}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-slate-800/60">
            <span className="text-4xs text-slate-400 font-mono flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${isSyncing ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`}></span>
              {isSyncing ? 'Syncing with Firestore...' : 'Connected to Cloud DB'}
            </span>
            <button
              onClick={onManualSync}
              disabled={isSyncing}
              className="text-4xs bg-blue-600 hover:bg-blue-700 text-white font-bold font-mono px-2 py-1 rounded transition-all cursor-pointer disabled:opacity-50"
            >
              Sync Now
            </button>
          </div>
        </div>

        {/* Visual Status Indicator Card */}
        <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800/40 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-emerald-500/10 rounded-md text-emerald-400">
              <Award className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-slate-200">Adaptive Assistant Engine</span>
          </div>
          
          <div className="space-y-1">
            <div className="flex justify-between text-3xs text-slate-400 font-mono">
              <span>KNOWLEDGE SYNCHRONIZATION</span>
              <span>{learnedCount > 0 ? 'SYNCHRONIZED' : 'READY'}</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-400 h-full transition-all duration-500 rounded-full" 
                style={{ width: `${Math.min(100, Math.max(8, learnedCount * 12))}%` }}
              />
            </div>
          </div>

          <p className="text-3xs text-slate-400 leading-relaxed">
            The assistant adapts to your feedback in real-time. User corrections and custom regulations are shared and applied globally to contextualize future queries.
          </p>
        </div>
      </div>

      {/* Footnote */}
      <div className="p-4 border-t border-slate-800 text-center text-3xs text-slate-500 font-mono min-w-[320px]">
        CIVICCODE ENGINE v1.2 • UTC ACTIVE
      </div>
    </aside>
  );
}
