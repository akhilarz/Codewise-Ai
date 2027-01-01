import React from 'react';
import { Gauge, RefreshCw } from 'lucide-react';
import type { UserProfile } from '../types';
export default function BillingPage({userProfile,onRefreshProfile}:{userProfile:UserProfile|null;onRefreshProfile:()=>void}) {
  return <section className="usage-view">
    <header><div className="usage-kicker"><Gauge size={17}/> WORKSPACE</div><h2>Usage</h2><p>View your current workspace activity.</p></header>
    <div className="usage-panel"><span>Account plan</span><strong>{userProfile?.plan || 'Guest'}</strong></div>
    <div className="usage-panel"><span>Daily requests</span><strong>{userProfile?.dailyUsage ?? '—'}</strong></div>
    <p>Model availability depends on your provider’s free-tier limits. Guest activity may not appear here.</p>
    {userProfile && <button onClick={onRefreshProfile}><RefreshCw size={16}/> Refresh usage</button>}
  </section>;
}
