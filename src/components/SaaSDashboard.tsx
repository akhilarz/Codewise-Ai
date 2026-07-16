import React, { useState } from 'react';
import { UserProfile } from '../types';
import { updateUserProfileData, changeUserPassword } from '../lib/firebase';
import { 
  User, Shield, BarChart3, Settings, Key, Bell, Check, 
  AlertCircle, Sparkles, RefreshCw, Layers, Zap, Database
} from 'lucide-react';

interface SaaSDashboardProps {
  userProfile: UserProfile | null;
  onRefreshProfile: () => void;
  onNavigateToTab: (tab: 'chat' | 'browse' | 'memories') => void;
}

export default function SaaSDashboard({ userProfile, onRefreshProfile, onNavigateToTab }: SaaSDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<'metrics' | 'profile' | 'preferences'>('metrics');
  const [name, setName] = useState(userProfile?.name || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [theme, setTheme] = useState(userProfile?.theme || 'dark');
  const [marketing, setMarketing] = useState(userProfile?.marketingNotifications !== false);
  const [alerts, setAlerts] = useState(userProfile?.alertNotifications !== false);
  
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!name.trim()) return;

    setIsLoading(true);
    try {
      if (userProfile?.uid) {
        await updateUserProfileData(userProfile.uid, { name });
        setSuccess('Profile name updated successfully!');
        onRefreshProfile();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update profile name.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!password) return;

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await changeUserPassword(password);
      setSuccess('Your password has been changed successfully!');
      setPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      let errMsg = err.message || 'Failed to change password.';
      if (errMsg.includes('auth/requires-recent-login')) {
        errMsg = 'For security reasons, this operation requires a recent sign-in. Please sign out and sign back in to change your password.';
      }
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePreferences = async () => {
    setError(null);
    setSuccess(null);
    setIsLoading(true);
    try {
      if (userProfile?.uid) {
        await updateUserProfileData(userProfile.uid, {
          theme,
          marketingNotifications: marketing,
          alertNotifications: alerts
        });
        setSuccess('Your system preferences have been saved successfully.');
        onRefreshProfile();
      }
    } catch (err: any) {
      setError('Failed to update preferences.');
    } finally {
      setIsLoading(false);
    }
  };

  const dailyLimit = 20;
  const currentUsage = userProfile?.dailyUsage || 0;
  const percentage = Math.min(100, Math.round((currentUsage / dailyLimit) * 100));

  // Simulated metrics over last week
  const usageHistory = [
    { day: 'Mon', count: 12 },
    { day: 'Tue', count: 18 },
    { day: 'Wed', count: 6 },
    { day: 'Thu', count: 15 },
    { day: 'Fri', count: 9 },
    { day: 'Sat', count: 3 },
    { day: 'Sun', count: currentUsage }
  ];

  return (
    <div id="saas-dashboard-root" className="flex-1 flex flex-col overflow-hidden bg-slate-50 font-mono">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 sm:px-8 py-4 sm:py-6 flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="text-md sm:text-lg font-display font-bold text-slate-900 flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#2B6CB0]" />
            <span>SaaS Dashboard & User Settings</span>
          </h2>
          <p className="text-2xs sm:text-xs text-slate-500">Track your daily API queries, active subscriptions, and profile configurations.</p>
        </div>
      </header>

      {/* Main Container split in Sub Navigation and Content Panel */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 max-w-4xl w-full mx-auto">
        
        {/* Profile Card Hero */}
        <div className="bg-gradient-to-r from-[#0B1E36] to-[#122E54] text-white p-6 rounded-2xl border border-[#1E3A5F] shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#1E3A5F] border border-[#4299E1]/30 rounded-xl text-white">
              <User className="w-8 h-8 text-[#4299E1]" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">{userProfile?.name || 'Auditor Specialist'}</h3>
              <p className="text-2xs text-slate-400 mt-1">{userProfile?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded border ${
                  userProfile?.plan === 'Free'
                    ? 'bg-slate-950/40 text-slate-300 border-slate-800'
                    : userProfile?.plan === 'Pro'
                      ? 'bg-blue-950/40 text-blue-300 border-blue-900'
                      : 'bg-emerald-950/40 text-emerald-300 border-emerald-900'
                }`}>
                  {userProfile?.plan?.toUpperCase() || 'FREE'} PLAN
                </span>
                <span className="text-[10px] text-slate-400">Created {userProfile?.createdAt ? new Date(userProfile.createdAt).toLocaleDateString() : 'recently'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigateToTab('chat')}
              className="bg-[#2B6CB0] hover:bg-[#3182CE] text-white text-xs font-bold px-4 py-2.5 rounded transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>LAUNCH CHAT</span>
            </button>
          </div>
        </div>

        {/* Global Feedback States */}
        {error && (
          <div className="p-3.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-start gap-2.5 animate-fadeIn">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs flex items-start gap-2.5 animate-fadeIn">
            <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {/* Sub-Navigation Tabs */}
        <div className="border-b border-slate-200 flex gap-6 text-xs font-bold text-slate-500">
          <button 
            onClick={() => { setActiveSubTab('metrics'); setError(null); setSuccess(null); }}
            className={`pb-3 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${activeSubTab === 'metrics' ? 'border-[#2B6CB0] text-slate-900' : 'border-transparent hover:text-slate-800'}`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>USAGE & QUOTA METRICS</span>
          </button>
          <button 
            onClick={() => { setActiveSubTab('profile'); setError(null); setSuccess(null); }}
            className={`pb-3 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${activeSubTab === 'profile' ? 'border-[#2B6CB0] text-slate-900' : 'border-transparent hover:text-slate-800'}`}
          >
            <User className="w-4 h-4" />
            <span>ACCOUNT SECURITY</span>
          </button>
          <button 
            onClick={() => { setActiveSubTab('preferences'); setError(null); setSuccess(null); }}
            className={`pb-3 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${activeSubTab === 'preferences' ? 'border-[#2B6CB0] text-slate-900' : 'border-transparent hover:text-slate-800'}`}
          >
            <Bell className="w-4 h-4" />
            <span>SYSTEM PREFERENCES</span>
          </button>
        </div>

        {/* Tab 1 Content: Metrics & Limits */}
        {activeSubTab === 'metrics' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Usage cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Daily Quota Tracking */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Daily Prompt Quota</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#112240]/10 text-[#2B6CB0] border border-[#2B6CB0]/20">
                      {userProfile?.plan === 'Free' ? 'FREE TIER' : 'UNLIMITED'}
                    </span>
                  </div>
                  
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold text-slate-900">{currentUsage}</span>
                    <span className="text-xs text-slate-500">/ {userProfile?.plan === 'Free' ? '20' : '∞'} queries sent today</span>
                  </div>

                  {userProfile?.plan === 'Free' && (
                    <div className="mt-4">
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-1.5">
                        <div 
                          className="bg-[#2B6CB0] h-full rounded-full transition-all duration-300" 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>{percentage}% Quota consumed</span>
                        <span>{20 - currentUsage} Left today</span>
                      </div>
                    </div>
                  )}

                  {userProfile?.plan !== 'Free' && (
                    <p className="text-2xs text-emerald-600 mt-4 leading-normal flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Enjoy unlimited AI audits and deep standard checks under {userProfile?.plan} Plan!</span>
                    </p>
                  )}
                </div>
              </div>

              {/* General Lifetime Statistics */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block mb-3">Lifetime Workspace Audits</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold text-slate-900">{userProfile?.totalRequests || 0}</span>
                    <span className="text-xs text-slate-500">compliant checks processed</span>
                  </div>
                  <p className="text-2xs text-slate-400 mt-4 leading-relaxed">
                    This counter tracks the sum of your model evaluations across MEP calculation, 
                    egress width comparisons, and structural inspections since account provisioning.
                  </p>
                </div>
              </div>

            </div>

            {/* Custom styled CSS Bar Chart */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Weekly Activity (API Requests)</h4>
              <div className="flex items-end justify-between h-40 pt-4 px-2 font-sans">
                {usageHistory.map((item, idx) => {
                  const maxVal = Math.max(...usageHistory.map(h => h.count), 1);
                  const barHeight = Math.max(5, Math.round((item.count / maxVal) * 100));
                  return (
                    <div key={idx} className="flex flex-col items-center gap-2 flex-1 group">
                      <div className="relative w-full flex justify-center">
                        {/* Tooltip */}
                        <div className="absolute bottom-full mb-1 bg-slate-900 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                          {item.count} reqs
                        </div>
                        {/* Bar */}
                        <div 
                          className="w-6 sm:w-8 bg-[#2B6CB0] hover:bg-[#3182CE] rounded transition-all duration-300 shadow-inner"
                          style={{ height: `${barHeight}px` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 font-bold">{item.day}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2 Content: Profile Settings & Password */}
        {activeSubTab === 'profile' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Update Profile Name */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-4 h-4 text-[#2B6CB0]" />
                <span>Update Contact Details</span>
              </h4>
              <form onSubmit={handleUpdateName} className="space-y-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">AUDITOR FULL NAME</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Saudi Build Analyst"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="bg-[#2B6CB0] hover:bg-[#3182CE] text-white font-bold px-4 py-2 rounded text-2xs transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1"
                >
                  {isLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>SAVE CONTACT DATA</span>
                </button>
              </form>
            </div>

            {/* Change Password */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Key className="w-4 h-4 text-[#2B6CB0]" />
                <span>Update Security Password</span>
              </h4>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">NEW SECURE PASSWORD</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">CONFIRM PASSWORD</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isLoading || !password}
                  className="bg-[#2B6CB0] hover:bg-[#3182CE] text-white font-bold px-4 py-2 rounded text-2xs transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1"
                >
                  {isLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>COMMIT PASSWORD UPDATE</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Tab 3 Content: Preferences */}
        {activeSubTab === 'preferences' && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6 animate-fadeIn">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-[#2B6CB0]" />
              <span>Workspace Configurations</span>
            </h4>

            {/* Theme Select */}
            <div className="space-y-2 border-b border-slate-100 pb-5">
              <label className="text-[10px] font-bold text-slate-500 block uppercase">Visual Canvas Theme</label>
              <div className="grid grid-cols-3 gap-3">
                {['light', 'dark', 'system'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t as any)}
                    className={`border rounded-lg p-2.5 text-xs font-bold transition-all cursor-pointer text-center capitalize ${
                      theme === t 
                        ? 'border-[#2B6CB0] bg-[#2B6CB0]/5 text-[#2B6CB0]' 
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    {t} Mode
                  </button>
                ))}
              </div>
            </div>

            {/* Notification Switches */}
            <div className="space-y-4">
              <label className="text-[10px] font-bold text-slate-500 block uppercase">SaaS System Notifications</label>
              
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="text-xs font-bold text-slate-800">SBC Audit Warnings & Reports</h5>
                  <p className="text-2xs text-slate-400 mt-0.5">Receive high-importance notifications when new municipality overrides are active.</p>
                </div>
                <input
                  type="checkbox"
                  checked={alerts}
                  onChange={(e) => setAlerts(e.target.checked)}
                  className="w-4 h-4 text-[#2B6CB0] focus:ring-blue-500 border-slate-300 rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <div>
                  <h5 className="text-xs font-bold text-slate-800">Compliance Feature Announcements</h5>
                  <p className="text-2xs text-slate-400 mt-0.5">Get updates regarding new models, PDF standard parsing, and GCC compliance updates.</p>
                </div>
                <input
                  type="checkbox"
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                  className="w-4 h-4 text-[#2B6CB0] focus:ring-blue-500 border-slate-300 rounded cursor-pointer"
                />
              </div>
            </div>

            {/* Save Btn */}
            <div className="border-t border-slate-100 pt-5">
              <button
                onClick={handleUpdatePreferences}
                disabled={isLoading}
                className="bg-[#2B6CB0] hover:bg-[#3182CE] text-white font-bold px-4 py-2.5 rounded text-2xs transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1"
              >
                {isLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>COMMIT PREFERENCES</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
