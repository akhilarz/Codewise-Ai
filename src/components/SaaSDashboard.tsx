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

  return (
    <div id="saas-dashboard-root" className="flex-1 flex flex-col overflow-hidden bg-slate-50 font-mono">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 sm:px-8 py-4 sm:py-6 flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="text-md sm:text-lg font-display font-bold text-slate-900 flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#2B6CB0]" />
            <span>Workspace dashboard</span>
          </h2>
          <p className="text-2xs sm:text-xs text-slate-500">View your activity and profile settings.</p>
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
              <h3 className="font-bold text-base text-white">{userProfile?.name || 'Guest workspace'}</h3>
              <p className="text-2xs text-slate-400 mt-1">{userProfile?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded border ${
                  userProfile?.plan === 'Free'
                    ? 'bg-slate-950/40 text-slate-300 border-slate-800'
                    : userProfile?.plan === 'Pro'
                      ? 'bg-blue-950/40 text-blue-300 border-blue-900'
                      : 'bg-emerald-950/40 text-emerald-300 border-emerald-900'
                }`}>
                  WORKSPACE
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
              <span>Open assistant</span>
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
            <span>Activity</span>
          </button>
          <button 
            onClick={() => { setActiveSubTab('profile'); setError(null); setSuccess(null); }}
            className={`pb-3 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${activeSubTab === 'profile' ? 'border-[#2B6CB0] text-slate-900' : 'border-transparent hover:text-slate-800'}`}
          >
            <User className="w-4 h-4" />
            <span>Profile</span>
          </button>
          <button 
            onClick={() => { setActiveSubTab('preferences'); setError(null); setSuccess(null); }}
            className={`pb-3 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${activeSubTab === 'preferences' ? 'border-[#2B6CB0] text-slate-900' : 'border-transparent hover:text-slate-800'}`}
          >
            <Bell className="w-4 h-4" />
            <span>Preferences</span>
          </button>
        </div>

        {activeSubTab === 'metrics' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Today’s requests</span>
              <div className="text-3xl font-bold text-slate-900 mt-3">{userProfile?.dailyUsage || 0}</div>
              <p className="text-xs text-slate-500 mt-3">Recorded for your account. Guest activity is not saved.</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Total requests</span>
              <div className="text-3xl font-bold text-slate-900 mt-3">{userProfile?.totalRequests || 0}</div>
              <p className="text-xs text-slate-500 mt-3">Recorded assistant requests for this account.</p>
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
                  <span>Save name</span>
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
                  <span>Update password</span>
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
              <label className="text-[10px] font-bold text-slate-500 block uppercase">Notification preferences</label>
              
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
                <span>Save preferences</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
