import React from 'react';
import { BookOpen, Brain, MessageSquare, ShieldAlert, Award, Database } from 'lucide-react';

interface SidebarProps {
  currentTab: 'chat' | 'browse' | 'memories';
  setTab: (tab: 'chat' | 'browse' | 'memories') => void;
  learnedCount: number;
  totalCodesCount: number;
}

export default function Sidebar({ currentTab, setTab, learnedCount, totalCodesCount }: SidebarProps) {
  return (
    <aside id="app-sidebar" className="w-80 bg-slate-900 text-slate-100 flex flex-col border-r border-slate-800">
      {/* App Branding */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg text-white">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-tight tracking-tight text-white">
              CivicCode AI
            </h1>
            <p className="text-xs text-slate-400 font-medium">Standards & Adaptive Learning</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1.5">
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
            <span>AI Assistant & Search</span>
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
            <span>Self-Learning Bank</span>
          </div>
          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 font-mono border border-emerald-800/30 font-semibold animate-pulse">
            +{learnedCount}
          </span>
        </button>
      </nav>

      {/* Visual Status Indicator Card */}
      <div className="p-4 m-4 bg-slate-950/60 rounded-xl border border-slate-800/40 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-emerald-500/10 rounded-md text-emerald-400">
            <Award className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-slate-200">Self-Learning Engine</span>
        </div>
        
        <div className="space-y-1">
          <div className="flex justify-between text-3xs text-slate-400 font-mono">
            <span>COGNITIVE ADAPTATION</span>
            <span>{learnedCount > 0 ? 'SYNCHRONIZED' : 'IDLE'}</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-emerald-400 h-full transition-all duration-500 rounded-full" 
              style={{ width: `${Math.min(100, Math.max(8, learnedCount * 12))}%` }}
            />
          </div>
        </div>

        <p className="text-3xs text-slate-400 leading-relaxed">
          The integrated LLM adapts in real-time. User corrections and custom regulations are saved locally to contextualize future queries.
        </p>
      </div>

      {/* Footnote */}
      <div className="p-4 border-t border-slate-800 text-center text-3xs text-slate-500 font-mono">
        CIVICCODE ENGINE v1.2 • UTC ACTIVE
      </div>
    </aside>
  );
}
