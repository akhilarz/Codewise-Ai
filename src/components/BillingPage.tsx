import React, { useState } from 'react';
import { UserProfile } from '../types';
import { CreditCard, Shield, Check, ArrowUpRight, Zap, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';

interface BillingPageProps {
  userProfile: UserProfile | null;
  onRefreshProfile: () => void;
}

export default function BillingPage({ userProfile, onRefreshProfile }: BillingPageProps) {
  const [isYearly, setIsYearly] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleCheckout = async (plan: 'Pro' | 'Enterprise') => {
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      if (!userProfile?.uid) {
        throw new Error("No active user session detected.");
      }

      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userProfile.uid,
          userEmail: userProfile.email,
          plan,
          period: isYearly ? 'yearly' : 'monthly'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to initiate checkout process.');
      }

      const data = await response.json();
      if (data.url) {
        // Redirect to Stripe Checkout or Simulation success URL
        window.location.href = data.url;
      } else {
        throw new Error('Invalid server checkout response.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during secure checkout redirection.');
      setIsLoading(false);
    }
  };

  const handlePortalRedirect = async () => {
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      if (!userProfile?.uid) {
        throw new Error("No active user session detected.");
      }

      const response = await fetch('/api/stripe/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: userProfile.uid })
      });

      if (!response.ok) {
        throw new Error('Failed to reach active customer portal.');
      }

      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('Invalid billing portal URL.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during billing portal redirection.');
      setIsLoading(false);
    }
  };

  // Direct simulation upgrade helper
  const handleSimulateSubscriptionSuccess = async (plan: 'Pro' | 'Enterprise') => {
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      if (!userProfile?.uid) {
        throw new Error("No active user session.");
      }

      const response = await fetch('/api/stripe/simulate-success', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userProfile.uid,
          userEmail: userProfile.email,
          plan,
          period: isYearly ? 'yearly' : 'monthly'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to trigger simulated upgrade.');
      }

      setSuccess(`Successfully simulated upgrade to ${plan}! Refreshing your auditor account...`);
      setTimeout(() => {
        onRefreshProfile();
        setIsLoading(false);
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'An error occurred during simulated upgrade.');
      setIsLoading(false);
    }
  };

  const handleCancelSimulate = async () => {
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      if (!userProfile?.uid) {
        throw new Error("No active user session.");
      }

      const response = await fetch('/api/stripe/simulate-cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: userProfile.uid })
      });

      if (!response.ok) {
        throw new Error('Failed to cancel subscription.');
      }

      setSuccess('Successfully simulated subscription cancellation. Back to Free plan.');
      setTimeout(() => {
        onRefreshProfile();
        setIsLoading(false);
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'An error occurred during subscription cancellation.');
      setIsLoading(false);
    }
  };

  return (
    <div id="billing-page-root" className="flex-1 flex flex-col overflow-hidden bg-slate-50 font-mono">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 sm:px-8 py-4 sm:py-6 flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="text-md sm:text-lg font-display font-bold text-slate-900 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#2B6CB0]" />
            <span>Billing Center & Plan Configurations</span>
          </h2>
          <p className="text-2xs sm:text-xs text-slate-500">Manage your active SaaS subscriptions, upgrade to premium models, and access secure payment portals.</p>
        </div>
      </header>

      {/* Main Panel */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 max-w-4xl w-full mx-auto">
        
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

        {/* Current Active Subscription Header */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">ACTIVE SYSTEM SUBSCRIPTION</span>
            <div className="flex items-center gap-3">
              <h3 className="text-xl font-black text-slate-900">
                {userProfile?.plan === 'Free' && 'Free Trial Plan'}
                {userProfile?.plan === 'Pro' && 'Pro Auditor Plan'}
                {userProfile?.plan === 'Enterprise' && 'Enterprise Team Plan'}
              </h3>
              <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded border ${
                userProfile?.plan === 'Free'
                  ? 'bg-slate-100 text-slate-600 border-slate-300'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
                {userProfile?.subscriptionId ? 'ACTIVE' : 'SANDBOX / TRIAL'}
              </span>
            </div>
            
            <p className="text-xs text-slate-500 mt-2 max-w-md">
              {userProfile?.plan === 'Free' 
                ? 'Your account is on the standard Free Trial tier, allowing up to 20 code queries and general building model audits per day.'
                : `Your Premium ${userProfile?.plan} workspace is active. Enjoy custom PDF uploads, unlimited compliance questions, and deep reasoning models.`}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 w-full md:w-auto">
            {userProfile?.plan !== 'Free' ? (
              <>
                <button
                  onClick={handlePortalRedirect}
                  disabled={isLoading}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-3 rounded text-xs transition-colors cursor-pointer text-center flex items-center justify-center gap-1.5"
                >
                  {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ArrowUpRight className="w-4 h-4" />}
                  <span>SECURE STRIPE PORTAL</span>
                </button>
                <button
                  onClick={handleCancelSimulate}
                  disabled={isLoading}
                  className="border border-rose-200 hover:bg-rose-50 text-rose-700 font-bold px-5 py-2.5 rounded text-xs transition-colors cursor-pointer text-center"
                >
                  SIMULATE CANCEL SUBSCRIPTION
                </button>
              </>
            ) : (
              <div className="text-2xs text-slate-400 font-bold flex items-center gap-1">
                <Shield className="w-4 h-4 text-slate-400" />
                <span>SELECT A PREMIUM PLAN BELOW</span>
              </div>
            )}
          </div>
        </div>

        {/* Upgrade Selection Grid (Only if free or testing) */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Change Active Service Tiers</h3>
              <p className="text-2xs text-slate-500 mt-0.5">Select a secure compliance plan configuration that matches your operational needs.</p>
            </div>
            
            {/* Toggle Monthly / Yearly */}
            <div className="inline-flex items-center gap-2 bg-slate-200 border border-slate-300 p-1 rounded-lg text-2xs font-bold">
              <button 
                onClick={() => setIsYearly(false)}
                className={`px-3 py-1.5 rounded transition-all cursor-pointer ${!isYearly ? 'bg-[#2B6CB0] text-white shadow-sm' : 'text-slate-500'}`}
              >
                MONTHLY
              </button>
              <button 
                onClick={() => setIsYearly(true)}
                className={`px-3 py-1.5 rounded transition-all cursor-pointer flex items-center gap-1 ${isYearly ? 'bg-[#2B6CB0] text-white shadow-sm' : 'text-slate-500'}`}
              >
                YEARLY <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1 rounded border border-emerald-300">SAVE 20%</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pro Auditor Card */}
            <div className={`p-6 rounded-2xl bg-white border shadow-sm flex flex-col justify-between ${userProfile?.plan === 'Pro' ? 'border-[#2B6CB0] ring-1 ring-[#2B6CB0]' : 'border-slate-200'}`}>
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between items-start">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Pro Auditor Tier</h4>
                    <span className="text-[9px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">BEST VALUE</span>
                  </div>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-3xl font-extrabold text-slate-900">${isYearly ? '10' : '1'}</span>
                    <span className="text-2xs text-slate-500">/{isYearly ? 'year' : 'month'}</span>
                  </div>
                  <p className="text-2xs text-slate-500 mt-2 leading-relaxed">Perfect for professional structural and MEP compliance reviewers handling regular regional projects.</p>
                </div>

                <div className="border-t border-slate-100 pt-5 space-y-2.5">
                  <span className="text-[9px] font-bold text-slate-400 tracking-wider block">KEY BENEFITS:</span>
                  <ul className="space-y-2">
                    {['Unlimited Compliance Queries', 'SBC 3.1 Pro & Deep Thinking Modes', 'Upload Custom PDFs up to 25MB', 'Prioritized Server-Side Latency'].map((ben, bIdx) => (
                      <li key={bIdx} className="text-xs text-slate-700 flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span>{ben}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-100 space-y-2">
                <button
                  onClick={() => handleCheckout('Pro')}
                  disabled={isLoading || userProfile?.plan === 'Pro'}
                  className="w-full bg-[#2B6CB0] hover:bg-[#3182CE] text-white font-bold py-3 rounded text-2xs tracking-wider transition-colors cursor-pointer disabled:opacity-50 text-center flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <span>SECURE CREDIT CARD UPGRADE</span>
                </button>
                <button
                  onClick={() => handleSimulateSubscriptionSuccess('Pro')}
                  disabled={isLoading || userProfile?.plan === 'Pro'}
                  className="w-full border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold py-2 rounded text-2xs transition-colors cursor-pointer text-center"
                >
                  SIMULATE DEV UPGRADE INSTANTLY
                </button>
              </div>
            </div>

            {/* Enterprise Team Card */}
            <div className={`p-6 rounded-2xl bg-white border shadow-sm flex flex-col justify-between ${userProfile?.plan === 'Enterprise' ? 'border-emerald-600 ring-1 ring-emerald-600' : 'border-slate-200'}`}>
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between items-start">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Enterprise Squad</h4>
                    <span className="text-[9px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">MAX PERFORMANCE</span>
                  </div>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-3xl font-extrabold text-slate-900">${isYearly ? '50' : '5'}</span>
                    <span className="text-2xs text-slate-500">/{isYearly ? 'year' : 'month'}</span>
                  </div>
                  <p className="text-2xs text-slate-500 mt-2 leading-relaxed">Configured for commercial consultancies, contractors, and team workspaces with strict regulatory flows.</p>
                </div>

                <div className="border-t border-slate-100 pt-5 space-y-2.5">
                  <span className="text-[9px] font-bold text-slate-400 tracking-wider block">KEY BENEFITS:</span>
                  <ul className="space-y-2">
                    {['Up to 5 Simultaneous active user seats', 'Shared Team PDF Knowledge Ingestion', 'Direct Export of PDF Compliance Audits', 'SLA Guaranteed Sub-Second Response'].map((ben, bIdx) => (
                      <li key={bIdx} className="text-xs text-slate-700 flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span>{ben}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-100 space-y-2">
                <button
                  onClick={() => handleCheckout('Enterprise')}
                  disabled={isLoading || userProfile?.plan === 'Enterprise'}
                  className="w-full bg-[#2B6CB0] hover:bg-[#3182CE] text-white font-bold py-3 rounded text-2xs tracking-wider transition-colors cursor-pointer disabled:opacity-50 text-center flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <span>SECURE CREDIT CARD UPGRADE</span>
                </button>
                <button
                  onClick={() => handleSimulateSubscriptionSuccess('Enterprise')}
                  disabled={isLoading || userProfile?.plan === 'Enterprise'}
                  className="w-full border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold py-2 rounded text-2xs transition-colors cursor-pointer text-center"
                >
                  SIMULATE DEV UPGRADE INSTANTLY
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
