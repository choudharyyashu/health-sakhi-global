import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import PreSearchConsentModal from './PreSearchConsentModal';

// Landing hero arranged as in the HealthSakhi web design (v4):
// "Before you begin" strip, family photo on the left, centred headline,
// trust line, search bar and free promise on the right.
export default function Hero({ onOpenDisclaimer, onOpenPolicies, onSearch }) {
  const { isDark } = useTheme();
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [pendingQuery, setPendingQuery] = useState('');
  const [showPreConsent, setShowPreConsent] = useState(false);

  const executeExplore = (text) => {
    if (typeof onSearch === 'function') {
      onSearch(text);
      return;
    }
    const target =
      document.getElementById('chat-assistant') ||
      document.getElementById('inline-category-chatboard') ||
      document.getElementById('categories');

    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (text) {
      window.dispatchEvent(new CustomEvent('health2app:explore', { detail: { query: text } }));
    }
  };

  const handleExplore = (concernText) => {
    const text = (concernText ?? query).trim();
    let hasConsent = false;
    try {
      hasConsent = sessionStorage.getItem('healthsakhi_ai_consent_ack') === 'true';
    } catch {
      hasConsent = false;
    }

    if (text && !hasConsent) {
      setPendingQuery(text);
      setShowPreConsent(true);
      return;
    }
    executeExplore(text);
  };

  const primary = 'var(--theme-primary, #2E8B57)';

  return (
    <section id="home" className="w-full transition-colors duration-300">
      {/* Before you begin strip */}
      <div
        className={`flex items-center gap-2 sm:gap-2.5 px-3 sm:px-6 py-2 sm:py-2.5 border-b text-[11px] sm:text-xs ${
          isDark ? 'bg-[#0F1C36] border-slate-800 text-amber-200' : 'bg-[#fff9ed] border-[#f0dfc1] text-[#644314]'
        }`}
      >
        <span aria-hidden="true">⚕</span>
        <span className="flex-1">
          <strong>{t('landing', 'beforeYouBegin', 'Before you begin:')}</strong>{' '}
          {t('landing', 'educationOnly', 'Health education only. Not diagnosis, treatment or emergency care.')}
        </span>
        {typeof onOpenDisclaimer === 'function' && (
          <button
            type="button"
            onClick={onOpenDisclaimer}
            className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1.5 font-bold cursor-pointer ${
              isDark ? 'bg-[#0B132B] border-amber-700 text-amber-200' : 'bg-white border-[#d4ab6a] text-[#63410f]'
            }`}
          >
            {t('landing', 'readAccept', 'Read & accept')}
          </button>
        )}
      </div>

      {/* Hero: photo left, copy right */}
      <div
        id="search-area"
        style={{
          background: isDark
            ? '#080D1A'
            : 'linear-gradient(125deg, #ffffff, var(--theme-soft-bg, #eaf6f2))',
          borderColor: isDark ? '#1e293b' : 'var(--theme-border, #b5d6ce)',
        }}
        className="border-b"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] items-center gap-5 md:gap-7 px-3 sm:px-5 py-4 sm:py-6">
          <img
            src="/assets/healthsakhi/family-hero.jpg"
            alt={t('landing', 'heroPhotoAlt', 'Indian family of several generations sitting together in a garden')}
            className="w-full h-auto aspect-[3/2] max-h-[220px] sm:max-h-[300px] md:max-h-[340px] xl:max-h-[380px] object-cover rounded-2xl shadow-[0_7px_24px_rgba(70,50,34,0.09)]"
            loading="eager"
          />

          <div className="w-full max-w-[620px] justify-self-center text-center">
            <h1
              style={{ color: isDark ? '#ffffff' : 'var(--theme-primary-hover, #247147)' }}
              className="text-[32px] sm:text-[40px] md:text-[36px] lg:text-[46px] xl:text-[52px] font-bold leading-[1.08] tracking-[-1.5px] mb-3 sm:mb-4"
            >
              <span className="block">{t('landing', 'heroLine1', 'Family Health')}</span>
              <span className="block">{t('landing', 'heroLine2', 'Made Simple.')}</span>
            </h1>

            <p
              style={{ color: isDark ? '#cbd5e1' : 'var(--theme-primary-hover, #247147)' }}
              className="text-[13px] sm:text-sm lg:text-lg font-semibold leading-relaxed mb-4 sm:mb-5"
            >
              {t('landing', 'trustLine', 'Doctor-created · Science-based · AI-assisted')}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleExplore();
              }}
              className="flex flex-col sm:flex-row gap-2 w-full max-w-[600px] mx-auto"
            >
              <label
                style={{ borderColor: primary }}
                className="flex-1 min-w-0 flex items-center gap-2 px-3 sm:px-4 rounded-full border bg-white dark:bg-[#0B132B] shadow-[0_4px_12px_rgba(0,0,0,0.035)]"
              >
                <Search className="w-5 h-5 shrink-0" style={{ color: primary }} aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('landing', 'searchPlaceholder', 'What is your health question?')}
                  aria-label={t('landing', 'searchAria', 'Health question')}
                  autoComplete="off"
                  className="w-full min-w-0 py-3 bg-transparent border-0 outline-none text-sm text-slate-900 dark:text-white placeholder-slate-400"
                />
              </label>
              <button
                type="submit"
                style={{ backgroundColor: primary }}
                className="shrink-0 px-4 sm:px-7 py-2.5 rounded-full text-white font-bold text-sm shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
              >
                {t('landing', 'searchButton', 'Search')}
              </button>
            </form>

            <p style={{ color: primary }} className="mt-4 sm:mt-5 text-[15px] sm:text-base lg:text-xl font-extrabold tracking-[-0.25px]">
              {t('landing', 'freePromise', 'Guess what? It’s absolutely free!!!')}
            </p>
          </div>
        </div>
      </div>
      <PreSearchConsentModal
        isOpen={showPreConsent}
        onCancel={() => {
          setShowPreConsent(false);
          setPendingQuery('');
        }}
        onOpenPolicies={onOpenPolicies}
        onConfirm={() => {
          const textToRun = pendingQuery;
          setShowPreConsent(false);
          setPendingQuery('');
          executeExplore(textToRun);
        }}
      />
    </section>
  );
}
