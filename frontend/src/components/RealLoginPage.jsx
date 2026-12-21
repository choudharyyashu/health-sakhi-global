import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, User, LogOut, ArrowLeft, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useRealAuth } from '../context/RealAuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { REAL_GOOGLE_CONFIG } from '../services/realGoogleAuth';

export default function RealLoginPage({ onBackToLanding }) {
  const { realUser, loading, login, registerPatient, loginWithGoogle, logout, checkAdminAccess } = useRealAuth();
  const { isDark } = useTheme();
  const { t } = useLanguage();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [adminCheckResult, setAdminCheckResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setAdminCheckResult(null);
    setSubmitting(true);

    const res = mode === 'login'
      ? await login(email, password)
      : await registerPatient(name, email, password);

    setSubmitting(false);
    if (!res.success) {
      setError(res.error);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setSubmitting(true);
    const res = await loginWithGoogle();
    setSubmitting(false);
    if (!res.success) {
      setError(res.error);
    }
  };

  const handleVerifyAdminEndpoint = async () => {
    const res = await checkAdminAccess();
    setAdminCheckResult(res);
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${isDark ? 'bg-[#070D1D] text-white' : 'bg-[#F4F9F6] text-slate-900'}`}>
      <div className={`w-full max-w-md rounded-2xl border p-6 shadow-xl space-y-5 ${isDark ? 'bg-[#0F1C36] border-slate-800' : 'bg-white border-emerald-200/80'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#059669]" />
            <div>
              <h1 className="text-lg font-black">{t('auth', 'realAuthTitle', 'Health2App™ Real Auth')}</h1>
              <p className="text-xs text-slate-500">{t('auth', 'realAuthSubtitle', 'Separate production authentication (non-demo)')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onBackToLanding}
            className="text-xs font-bold text-[#059669] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t('common', 'backBtn', 'Back')}</span>
          </button>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs font-semibold text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Validating session...</span>
          </div>
        ) : realUser ? (
          <div className="space-y-4">
            <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-900/60 border-slate-700' : 'bg-[#F4F9F6] border-emerald-200'}`}>
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>Authenticated via Server JWT</span>
              </div>
              <div className="mt-2 text-xs space-y-1">
                <div><strong>Name:</strong> {realUser.name}</div>
                <div><strong>Email:</strong> {realUser.email}</div>
                <div><strong>Server-Verified Role:</strong> <span className="uppercase font-black">{realUser.role}</span></div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleVerifyAdminEndpoint}
                className="flex-1 py-2 px-3 rounded-xl bg-[#059669] text-white text-xs font-bold hover:bg-[#047857] cursor-pointer"
              >
                Test Protected Admin API
              </button>
              <button
                type="button"
                onClick={logout}
                className="py-2 px-3 rounded-xl border border-rose-300 text-rose-600 text-xs font-bold hover:bg-rose-50 flex items-center gap-1 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>

            {adminCheckResult && (
              <div className={`p-3 rounded-xl border text-xs font-mono ${adminCheckResult.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
                HTTP {adminCheckResult.status}: {JSON.stringify(adminCheckResult.data)}
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); }}
                className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${mode === 'login' ? 'bg-white text-[#059669] shadow-xs' : 'text-slate-500'}`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setError(''); }}
                className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${mode === 'register' ? 'bg-white text-[#059669] shadow-xs' : 'text-slate-500'}`}
              >
                Register Patient
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === 'register' && (
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none focus:border-[#059669]"
                  />
                </div>
              )}

              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none focus:border-[#059669]"
                />
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={mode === 'register' ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Password (min 8 characters)' : 'Password'}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none focus:border-[#059669]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Patient Account'}
              </button>
            </form>

            <div className="pt-2 border-t border-slate-200/70">
              <button
                type="button"
                onClick={handleGoogle}
                disabled={submitting}
                className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer disabled:opacity-60"
              >
                {REAL_GOOGLE_CONFIG.isConfigured ? 'Continue with Google' : 'Continue with Google (Not Configured)'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
