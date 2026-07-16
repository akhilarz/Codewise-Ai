import React, { useState, useEffect } from 'react';
import { UserProfile, AdminStats, ApiLog } from '../types';
import { 
  ShieldAlert, ShieldCheck, Users, Activity, DollarSign, 
  Clock, Database, RefreshCw, AlertCircle, Trash2, Play, CheckCircle
} from 'lucide-react';

interface AdminDashboardProps {
  userProfile: UserProfile | null;
}

export default function AdminDashboard({ userProfile }: AdminDashboardProps) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [logs, setLogs] = useState<ApiLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isAdmin = userProfile?.role === 'admin' || userProfile?.email === 'akhil98955@gmail.com';

  const fetchAdminData = async () => {
    if (!isAdmin) return;
    setIsLoading(true);
    setError(null);
    try {
      // 1. Fetch live metrics
      const statsResponse = await fetch('/api/admin/stats');
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      } else {
        throw new Error('Failed to retrieve system statistics.');
      }

      // 2. Fetch live logs
      const logsResponse = await fetch('/api/admin/logs');
      if (logsResponse.ok) {
        const logsData = await logsResponse.json();
        setLogs(logsData);
      } else {
        throw new Error('Failed to retrieve API telemetry logs.');
      }
    } catch (err: any) {
      console.error('Admin loading failed:', err);
      setError(err.message || 'An error occurred while fetching secure administrative data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [userProfile]);

  const handleSimulateActivity = async () => {
    setError(null);
    setSuccess(null);
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/simulate-activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminUid: userProfile?.uid })
      });
      if (response.ok) {
        setSuccess('Successfully simulated customer usage telemetry logs across the platform.');
        fetchAdminData();
      } else {
        throw new Error('Failed to trigger platform simulation.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during activity simulation.');
      setIsLoading(false);
    }
  };

  const handleClearLogs = async () => {
    if (!window.confirm('Are you absolutely sure you want to purge all system telemetry logs? This is irreversible.')) {
      return;
    }
    setError(null);
    setSuccess(null);
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/clear-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminUid: userProfile?.uid })
      });
      if (response.ok) {
        setSuccess('All telemetry database records successfully purged.');
        fetchAdminData();
      } else {
        throw new Error('Failed to purge log files.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during system log purging.');
      setIsLoading(false);
    }
  };

  if (!isAdmin) {
    return (
      <div id="admin-unauthorized" className="flex-1 flex flex-col justify-center items-center p-8 bg-slate-50 font-mono text-center">
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl max-w-md space-y-3 shadow-sm">
          <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
          <h3 className="text-sm font-bold uppercase tracking-wider">Access Restrict: Admin Privileges Required</h3>
          <p className="text-2xs text-slate-500 leading-relaxed">
            Your current profile role does not possess the credentials necessary to view SaaS telemetry, 
            MRR metrics, or user activity logs. Please switch to an administrator profile.
          </p>
          <div className="text-[10px] text-rose-800 font-bold bg-rose-100/50 py-1 px-2 rounded border border-rose-200">
            Current Email: {userProfile?.email || 'Guest Session'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="admin-dashboard-root" className="flex-1 flex flex-col overflow-hidden bg-slate-50 font-mono">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 sm:px-8 py-4 sm:py-6 flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="text-md sm:text-lg font-display font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span>SaaS Admin Control Panel</span>
          </h2>
          <p className="text-2xs sm:text-xs text-slate-500">Monitor active subscribers, aggregate server MRR, verify model latency, and view API logs.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchAdminData}
            disabled={isLoading}
            className="p-2 border border-slate-200 hover:bg-slate-50 rounded text-slate-600 cursor-pointer disabled:opacity-50"
            title="Refresh logs and metrics"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          
          <button
            onClick={handleSimulateActivity}
            disabled={isLoading}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-2 rounded text-2xs cursor-pointer flex items-center gap-1.5"
            title="Inject mock logs for dashboard demonstration"
          >
            <Play className="w-3.5 h-3.5" />
            <span>SIMULATE SaaS REVENUE & USAGE</span>
          </button>
          
          <button
            onClick={handleClearLogs}
            disabled={isLoading}
            className="border border-rose-200 hover:bg-rose-50 text-rose-700 font-bold px-3 py-2 rounded text-2xs cursor-pointer flex items-center gap-1.5"
            title="Clear all logs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>PURGE LOGS</span>
          </button>
        </div>
      </header>

      {/* Main Panel */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 max-w-6xl w-full mx-auto">
        
        {/* Global Feedback States */}
        {error && (
          <div className="p-3.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-start gap-2.5 animate-fadeIn">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs flex items-start gap-2.5 animate-fadeIn">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {/* 1. Aggregated Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Total Registered Users */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Total Users</span>
              <span className="text-xl font-extrabold text-slate-900">{stats?.totalUsers ?? '—'}</span>
            </div>
          </div>

          {/* Cumulative Platform Revenue */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Cumulative MRR</span>
              <span className="text-xl font-extrabold text-slate-900">${stats?.mrrRevenue ?? '—'}</span>
            </div>
          </div>

          {/* Cumulative Platform Requests */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">API Requests</span>
              <span className="text-xl font-extrabold text-slate-900">{stats?.totalRequests ?? '—'}</span>
            </div>
          </div>

          {/* Average Server latency */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Avg Latency</span>
              <span className="text-xl font-extrabold text-slate-900">{stats?.avgLatency ? `${Math.round(stats.avgLatency)}ms` : '—'}</span>
            </div>
          </div>
        </div>

        {/* 2. Platform Usage Telemetry Grid */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Database className="w-4 h-4 text-slate-500" />
              <span>Real-Time Request Telemetry Logs</span>
            </h3>
            <span className="text-[10px] font-mono font-bold bg-slate-200 text-slate-600 px-2 py-0.5 rounded border border-slate-300">
              Showing {logs.length} active queries
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100 text-[10px] font-extrabold text-slate-500 tracking-wider">
                  <th className="px-6 py-3">TIMESTAMP</th>
                  <th className="px-6 py-3">USER ACCOUNT</th>
                  <th className="px-6 py-3">ROUTE</th>
                  <th className="px-6 py-3">MODEL</th>
                  <th className="px-6 py-3">LATENCY</th>
                  <th className="px-6 py-3 text-right">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-xs text-slate-400">
                      No request telemetry logs found in the database. Use 'SIMULATE SaaS REVENUE & USAGE' above to populate sample records.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors text-xs text-slate-700">
                      <td className="px-6 py-3.5 font-mono text-[10px] text-slate-400 whitespace-nowrap">
                        {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                      </td>
                      <td className="px-6 py-3.5 font-bold text-slate-900 max-w-[180px] truncate" title={log.email || 'Unknown'}>
                        {log.email || 'Anonymous Session'}
                      </td>
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <span className="font-mono text-2xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                          {log.endpoint}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 font-mono text-[10px] text-slate-500 whitespace-nowrap">
                        {log.modelUsed || '—'}
                      </td>
                      <td className="px-6 py-3.5 font-bold text-slate-800 whitespace-nowrap">
                        {log.responseTimeMs ? `${Math.round(log.responseTimeMs)}ms` : '—'}
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded border ${
                          log.success !== false
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}>
                          {log.success !== false ? 'SUCCESS (200)' : 'FAILED (500)'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
