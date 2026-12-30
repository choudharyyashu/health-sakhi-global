import React, { useEffect, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { adminRequest } from '../utils/adminApi';

const INPUT = 'w-full sm:w-48 px-3 py-2 rounded-xl border border-emerald-200/80 dark:border-slate-700 bg-white dark:bg-[#080D1A] text-slate-800 dark:text-white outline-none tracking-widest focus:border-[#059669]';
const BUTTON = 'px-4 py-2 rounded-xl bg-[#059669] text-white font-bold text-xs hover:bg-[#047857] disabled:opacity-50 cursor-pointer';

/** Switches the authenticator-app step on or off for the admin who is signed in. */
export default function TwoFactorSetup({ showToast }) {
  const { t, tx } = useLanguage();
  const [isOn, setIsOn] = useState(null);
  const [setup, setSetup] = useState(null);
  const [recoveryCodes, setRecoveryCodes] = useState(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    adminRequest('/api/auth/2fa').then((data) => setIsOn(data.enabled)).catch((err) => setError(err.message));
  }, []);

  const run = async (action) => {
    setIsBusy(true);
    setError('');
    try {
      await action();
      setCode('');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBusy(false);
    }
  };

  const start = () => run(async () => setSetup(await adminRequest('/api/auth/2fa/setup', { method: 'POST' })));
  const enable = () => run(async () => {
    const data = await adminRequest('/api/auth/2fa/enable', { method: 'POST', body: { code } });
    setRecoveryCodes(data.recoveryCodes);
    setSetup(null);
    setIsOn(true);
  });
  const disable = () => run(async () => {
    await adminRequest('/api/auth/2fa/disable', { method: 'POST', body: { code } });
    setRecoveryCodes(null);
    setIsOn(false);
    showToast(tx('Two-factor authentication is now off for your account.'));
  });

  const codeInput = (
    <input
      type="text"
      autoComplete="one-time-code"
      aria-label={tx('6-digit code')}
      placeholder={tx('6-digit code')}
      value={code}
      onChange={(e) => setCode(e.target.value)}
      className={INPUT}
    />
  );

  return (
    <div className="p-4 rounded-xl bg-[#F4F9F6] dark:bg-[#0B132B] border border-emerald-200/70 dark:border-slate-800 space-y-3">
      <div className="flex items-start gap-3">
        <KeyRound className="w-4 h-4 mt-0.5 shrink-0 text-[#059669]" />
        <div className="min-w-0">
          <div className="font-bold text-slate-900 dark:text-white">
            {t('admin', 'twoFactorAuthLabel', 'Two-Factor Authentication (2FA) for Admins')}
            {isOn !== null && (
              <span className={`ml-2 text-[11px] ${isOn ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>
                {isOn ? tx('On for your account') : tx('Off for your account')}
              </span>
            )}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-300">
            {t('admin', 'twoFactorAuthDesc', 'Requires authenticator app code on every admin login.')}{' '}
            {tx('Each admin switches it on for their own account.')}
          </div>
        </div>
      </div>

      {isOn === false && !setup && (
        <button type="button" disabled={isBusy} onClick={start} className={BUTTON}>{tx('Turn on')}</button>
      )}

      {setup && (
        <div className="space-y-3 text-xs text-slate-700 dark:text-slate-200">
          <p>{tx('1. Open Google Authenticator (or a similar app) and choose "Enter a setup key".')}</p>
          <p>{tx('2. Type this key in the app:')}</p>
          <code className="block break-all rounded-lg bg-white dark:bg-[#080D1A] border border-slate-200 dark:border-slate-700 p-2.5 font-bold tracking-wider">
            {setup.secret.match(/.{1,4}/g).join(' ')}
          </code>
          <a href={setup.uri} className="inline-block font-bold text-[#059669] dark:text-emerald-400 underline">
            {tx('On this phone: open it directly in the app')}
          </a>
          <p>{tx('3. Type the 6-digit code that the app shows:')}</p>
          <div className="flex flex-wrap gap-2">
            {codeInput}
            <button type="button" disabled={isBusy || !code.trim()} onClick={enable} className={BUTTON}>{tx('Confirm')}</button>
            <button type="button" onClick={() => setSetup(null)} className="px-3 py-2 text-xs font-bold text-slate-500 dark:text-slate-300 cursor-pointer">{tx('Cancel')}</button>
          </div>
        </div>
      )}

      {recoveryCodes && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-200 space-y-2">
          <p className="font-bold">{tx('Write these recovery codes down now. They are shown only once.')}</p>
          <p>{tx('If you lose your phone, one of these codes lets you sign in. Each works once.')}</p>
          <div className="grid grid-cols-2 gap-1 font-mono font-bold">
            {recoveryCodes.map((item) => <span key={item}>{item}</span>)}
          </div>
        </div>
      )}

      {isOn && (
        <div className="space-y-2">
          <p className="text-[11px] text-slate-500 dark:text-slate-300">{tx('To turn it off, type a new code from your app or a recovery code.')}</p>
          <div className="flex flex-wrap gap-2">
            {codeInput}
            <button type="button" disabled={isBusy || !code.trim()} onClick={disable} className="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 dark:text-rose-300 font-bold text-xs disabled:opacity-50 cursor-pointer">{tx('Turn off')}</button>
          </div>
        </div>
      )}

      {error && <p role="alert" className="text-xs font-semibold text-rose-700 dark:text-rose-300">{tx(error)}</p>}
    </div>
  );
}
