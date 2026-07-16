import React, { useState } from 'react';
import { signUpUser, loginUser, resetUserPassword, loginWithGoogle, loginWithGitHub } from '../lib/firebase';
import { BookOpen, KeyRound, Mail, User, Sparkles, Check, AlertCircle, RefreshCw, Github } from 'lucide-react';

interface AuthPageProps {
  onAuthSuccess: (uid: string) => void;
  initialMode?: 'login' | 'signup';
}

export default function AuthPage({ onAuthSuccess, initialMode = 'login' }: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      if (mode === 'signup') {
        if (!name || !email || !password) {
          throw new Error('All fields are required.');
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters long.');
        }
        const profile = await signUpUser(email, password, name);
        setSuccess('Account created successfully! Redirecting...');
        setTimeout(() => onAuthSuccess(profile.uid), 1500);
      } else if (mode === 'login') {
        if (!email || !password) {
          throw new Error('Please enter both email and password.');
        }
        const userCredential = await loginUser(email, password);
        if (userCredential && userCredential.user) {
          setSuccess('Login successful! Welcome back.');
          setTimeout(() => onAuthSuccess(userCredential.user.uid), 1500);
        }
      } else if (mode === 'forgot') {
        if (!email) {
          throw new Error('Please provide your email address.');
        }
        await resetUserPassword(email);
        setSuccess('Password reset link sent to your email! Please check your inbox.');
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      let errMsg = err.message || 'An unexpected error occurred during authentication.';
      if (errMsg.includes('auth/email-already-in-use')) {
        errMsg = 'This email address is already registered. Please sign in instead.';
      } else if (errMsg.includes('auth/invalid-credential') || errMsg.includes('auth/user-not-found') || errMsg.includes('auth/wrong-password')) {
        errMsg = 'Incorrect email or password. Please verify your credentials and try again.';
      } else if (errMsg.includes('auth/invalid-email')) {
        errMsg = 'Please provide a valid email format (e.g. analyst@civiccode.ai).';
      }
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProviderLogin = async (provider: 'google' | 'github') => {
    setError(null);
    setIsLoading(true);
    try {
      const profile = provider === 'google' ? await loginWithGoogle() : await loginWithGitHub();
      if (profile) {
        setSuccess(`Signed in successfully as ${profile.name}!`);
        setTimeout(() => onAuthSuccess(profile.uid), 1500);
      }
    } catch (err: any) {
      console.error(`${provider} Login failed:`, err);
      setError(err.message || `Failed to sign in with ${provider === 'google' ? 'Google' : 'GitHub'}. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="auth-page-container" className="min-h-screen bg-[#071324] text-slate-100 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-mono">
      {/* Visual background grids */}
      <div className="absolute inset-0 bg-tech-grid-dark opacity-10 pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Brand Header */}
      <div className="mb-8 text-center z-10">
        <div className="inline-flex p-3 bg-[#1E3A5F]/60 border border-[#3182CE]/40 rounded-xl text-[#4299E1] shadow-lg mb-4">
          <BookOpen className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold font-display text-white tracking-tight">
          CODEWISE <span className="text-[#3182CE]">AI</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-sm">Professional Building Codes, MEP, and Fire Safety Compliance Platform</p>
      </div>

      {/* Auth Card */}
      <div className="w-full max-w-md bg-[#0B1E36]/90 border border-[#1E3A5F] rounded-2xl p-8 shadow-2xl z-10 backdrop-blur-md relative">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 via-[#3182CE] to-emerald-400" />
        
        <h2 className="text-lg font-bold font-display text-white mb-2 text-center">
          {mode === 'login' && 'MEMBER SIGN IN'}
          {mode === 'signup' && 'REGISTER NEW PROFILE'}
          {mode === 'forgot' && 'PASSWORD RECOVERY'}
        </h2>
        
        <p className="text-2xs text-slate-400 text-center mb-6">
          {mode === 'login' && 'Access the secure audit systems & baseline databases'}
          {mode === 'signup' && 'Create your municipal workspace and standard profiles'}
          {mode === 'forgot' && 'Provide your email to receive recovery instructions'}
        </p>

        {error && (
          <div className="mb-5 p-3 rounded-lg border border-rose-950 bg-rose-950/20 text-rose-300 text-xs flex items-start gap-2.5 animate-fadeIn">
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-5 p-3 rounded-lg border border-emerald-950 bg-emerald-950/20 text-emerald-300 text-xs flex items-start gap-2.5 animate-fadeIn">
            <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">FULL NAME</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Saudi Build Analyst"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#112240] border border-[#1E3A5F] hover:border-[#3182CE] rounded-lg pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#3182CE] transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">EMAIL ADDRESS</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                placeholder="analyst@civiccode.ai"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#112240] border border-[#1E3A5F] hover:border-[#3182CE] rounded-lg pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#3182CE] transition-colors"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex justify-between mb-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">PASSWORD</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-[9px] text-[#4299E1] hover:underline focus:outline-none"
                  >
                    FORGOT?
                  </button>
                )}
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#112240] border border-[#1E3A5F] hover:border-[#3182CE] rounded-lg pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#3182CE] transition-colors"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#2B6CB0] hover:bg-[#3182CE] text-white font-bold py-3 rounded-lg text-xs tracking-wider transition-all shadow-lg hover:shadow-blue-500/10 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
          >
            {isLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
            {mode === 'login' && 'SECURE SIGN IN'}
            {mode === 'signup' && 'PROVISION ACCOUNT'}
            {mode === 'forgot' && 'SEND RECOVERY EMAIL'}
          </button>
        </form>

        {/* Third Party Login Separator */}
        {mode !== 'forgot' && (
          <div className="mt-6 space-y-4">
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-[#1E3A5F]/60"></div>
              <span className="flex-shrink mx-4 text-[9px] text-slate-500 font-bold tracking-widest uppercase">OR CONNECT WITH</span>
              <div className="flex-grow border-t border-[#1E3A5F]/60"></div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleProviderLogin('google')}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 bg-[#112240] hover:bg-[#1A365D] text-slate-200 border border-[#1E3A5F] rounded-lg py-2 text-[10px] font-bold transition-all hover:border-[#4299E1]/40 cursor-pointer disabled:opacity-50"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                </svg>
                GOOGLE
              </button>
              
              <button
                type="button"
                onClick={() => handleProviderLogin('github')}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 bg-[#112240] hover:bg-[#1A365D] text-slate-200 border border-[#1E3A5F] rounded-lg py-2 text-[10px] font-bold transition-all hover:border-[#4299E1]/40 cursor-pointer disabled:opacity-50"
              >
                <Github className="w-4 h-4 text-slate-200" />
                GITHUB
              </button>
            </div>
          </div>
        )}

        {/* Footer Switching */}
        <div className="mt-8 text-center border-t border-[#1E3A5F]/40 pt-5">
          {mode === 'login' && (
            <p className="text-2xs text-slate-400">
              New analyst to the system?{' '}
              <button onClick={() => setMode('signup')} className="text-[#4299E1] font-bold hover:underline">
                REGISTER HERE
              </button>
            </p>
          )}

          {mode === 'signup' && (
            <p className="text-2xs text-slate-400">
              Already have an auditor account?{' '}
              <button onClick={() => setMode('login')} className="text-[#4299E1] font-bold hover:underline">
                SIGN IN SECURELY
              </button>
            </p>
          )}

          {mode === 'forgot' && (
            <p className="text-2xs text-slate-400">
              Remembered your credentials?{' '}
              <button onClick={() => setMode('login')} className="text-[#4299E1] font-bold hover:underline">
                RETURN TO SIGN IN
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
