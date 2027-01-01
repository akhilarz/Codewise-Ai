import React from 'react';
import { BookOpen, Layers3, MessageSquare, Library, NotebookPen, LayoutDashboard, CreditCard, RefreshCw, Sun, Moon, LogOut, X, ArrowUpRight } from 'lucide-react';

interface SidebarProps {
  currentTab: 'chat' | 'browse' | 'memories' | 'dashboard' | 'billing' | 'admin';
  setTab: (tab: SidebarProps['currentTab']) => void;
  learnedCount: number; totalCodesCount: number; currentUser: string;
  setCurrentUser: (user:string)=>void; isSyncing:boolean; onManualSync:()=>void;
  users?: {email:string;name:string;role?:string}[]; isOpen?:boolean; onClose?:()=>void;
  userEmail?:string; userPlan?:string; isAdmin?:boolean; onSignOut?:()=>void;
  onRequestLogin?:()=>void; theme:'light'|'dark'; toggleTheme:()=>void;
}
export default function Sidebar(p: SidebarProps) {
  const items = [
    {id:'chat', label:'Assistant', icon:MessageSquare},
    {id:'browse', label:'Standards library', icon:Library},
    {id:'memories', label:'Custom rules', icon:NotebookPen},
    {id:'dashboard', label:'Dashboard', icon:LayoutDashboard},
    {id:'billing', label:'Usage', icon:CreditCard},
    ...(p.isAdmin ? [{id:'admin',label:'Administration',icon:BookOpen}] : [])
  ] as const;
  return <aside id="app-sidebar" className={`workspace-sidebar ${p.isOpen?'is-open':''}`}>
    <div className="workspace-brand"><a href="/" className="atlas-brand workspace-wordmark"><span className="atlas-symbol"><Layers3 size={20}/></span>CodeWise <span className="atlas-ai">AI</span></a>
      <button className="sidebar-close" onClick={p.onClose} aria-label="Close navigation"><X size={18}/></button>
    </div>
    <div className="sidebar-label">WORKSPACE</div>
    <nav className="workspace-nav" aria-label="Workspace navigation">
      {items.map(({id,label,icon:Icon})=><button key={id} id={`nav-${id}-btn`} aria-current={p.currentTab===id?'page':undefined}
        onClick={()=>p.setTab(id as SidebarProps['currentTab'])}><Icon size={18}/><span>{label}</span></button>)}
    </nav>
    <div className="sidebar-divider"/>
    <div className="sidebar-label">RESOURCES</div>
    <nav className="workspace-nav"><a href="/guides/"><BookOpen size={18}/>Study guides <ArrowUpRight size={14} className="resource-arrow"/></a></nav>
    <div className="sidebar-bottom">
      <button onClick={p.onManualSync} disabled={p.isSyncing}><RefreshCw size={16} className={p.isSyncing?'animate-spin':''}/>{p.isSyncing?'Syncing':'Sync library'}</button>
      <button onClick={p.toggleTheme}>{p.theme==='dark'?<Sun size={16}/>:<Moon size={16}/>} {p.theme==='dark'?'Light appearance':'Dark appearance'}</button>
      <div className="account-block"><div className="account-avatar">{p.userEmail ? p.userEmail[0].toUpperCase() : 'G'}</div>
        <div className="account-info"><strong>{p.userEmail || 'Guest workspace'}</strong><span>{p.userEmail ? p.userPlan || 'Free' : 'Local session'}</span></div>
      </div>
      <button className="account-action" onClick={p.userEmail?p.onSignOut:p.onRequestLogin}>{p.userEmail?<><LogOut size={16}/>Sign out</>:'Sign in'}</button>
    </div>
  </aside>
}
