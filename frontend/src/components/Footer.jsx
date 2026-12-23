import React, { useState } from 'react';
import { ShieldCheck, Heart, AlertCircle, ExternalLink, Globe, Phone } from 'lucide-react';
import { BRAND } from '../config/brand';
import { FOUNDER_INFO, COMPANY_INFO } from '../config/company';
import { useLanguage } from '../context/LanguageContext';

// HealthSakhi footer (v4 web design): soft themed surface, lotus brand,
// policy links, and a country-aware emergency number.
const BRAND_NAME = 'HealthSakhi';
const BRAND_TAGLINE = 'One Family. One Search. One App.';
const LOTUS_SRC = '/assets/healthsakhi/lotus.png';

const EMERGENCY_NUMBERS = [
  { value: '112', label: 'India (112 · ambulance 108)' },
  { value: '998', label: 'UAE (ambulance 998)' },
  { value: '911', label: 'USA / Canada' },
  { value: '999', label: 'UK' },
  { value: '000', label: 'Australia' },
];

const primary = 'var(--theme-primary, #2E8B57)';
const deep = 'var(--theme-primary-hover, #247147)';
const soft = 'var(--theme-soft-bg, #eaf6f2)';
const line = 'var(--theme-border, #b5d6ce)';

export default function Footer({ onOpenDisclaimer, onOpenAgeGate, onOpenPrivacyCentre, onOpenPolicies, onNavigate }) {
  const { currentLang, setLanguage, supportedLanguages, t, tx } = useLanguage();
  const [emergencyNumber, setEmergencyNumber] = useState('112');

  const handleScrollTo = (e, targetId) => {
    e.preventDefault();
    if (targetId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (targetId === 'chat-assistant') {
      const chatEl =
        document.getElementById('chat-assistant') ||
        document.getElementById('inline-category-chatboard') ||
        document.getElementById('categories');
      if (chatEl) {
        chatEl.scrollIntoView({
          behavior: 'smooth',
          block: chatEl.id === 'inline-category-chatboard' ? 'center' : 'start',
        });
      }
      return;
    }
    if (targetId === 'about') {
      const el = document.getElementById('about') || document.getElementById('founder');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const goToLogin = () => (onNavigate ? onNavigate('/login') : (window.location.pathname = '/login'));

  const linkClass = 'hover:underline underline-offset-2 transition-colors py-0.5 block text-left cursor-pointer';
  const headingClass = 'text-sm font-bold uppercase tracking-wider mb-4';

  return (
    <footer
      style={{ backgroundColor: soft, borderColor: line }}
      className="text-slate-700 pt-10 pb-7 border-t"
    >
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">

        {/* Top Disclaimer Banner */}
        <div className="mb-9 p-4 rounded-2xl bg-[#fff9ed] border border-[#f0dfc1] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#644314]">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              {t('footer', 'disclaimerNotice', `Clinical Safety Notice: ${BRAND_NAME} provides educational guidance based on ${FOUNDER_INFO.experience} of physician experience. It does not provide definitive medical diagnoses or replace an emergency room.`)}
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenDisclaimer}
            className="w-full sm:w-auto text-center px-4 py-2 rounded-xl bg-white hover:bg-amber-50 text-[#63410f] font-bold border border-[#d4ab6a] text-xs sm:text-sm shrink-0 transition-colors cursor-pointer"
          >
            {t('nav', 'disclaimer', 'Read Disclaimer')}
          </button>
        </div>

        {/* Main Footer Grid */}
        <div
          style={{ borderColor: line }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 pb-9 border-b"
        >

          {/* Brand Info (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <button
              type="button"
              onClick={(e) => handleScrollTo(e, 'home')}
              className="flex items-center gap-2.5 text-left cursor-pointer"
              aria-label={`${BRAND_NAME} – ${t('nav', 'home', 'Home')}`}
            >
              <img src={LOTUS_SRC} alt="" aria-hidden="true" className="w-11 h-11 rounded-full object-cover shrink-0" />
              <span className="flex flex-col">
                <span style={{ color: deep }} className="text-2xl font-semibold tracking-[-0.8px] leading-none">
                  {BRAND_NAME}
                </span>
                <small className="text-[11px] font-medium text-slate-700 mt-1">{tx(BRAND_TAGLINE)}</small>
              </span>
            </button>

            <p className="text-sm text-slate-600 font-medium leading-relaxed max-w-sm">
              {t('landing', 'footerAbout', 'Your family health companion. Doctor-created · Science-based · AI-assisted. Absolutely free.')}
            </p>

            {/* Dr. Pratap Credentials Badge */}
            <div style={{ borderColor: line }} className="p-3 rounded-xl bg-white/80 border space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <ShieldCheck className="w-4 h-4" style={{ color: primary }} />
                <span>{t('footer', 'clinicalEditor', 'Clinical Editor:')} {tx(FOUNDER_INFO.name)}</span>
              </div>
              <p className="text-[11px] text-slate-500">
                {tx(FOUNDER_INFO.credentials)} • {tx(FOUNDER_INFO.experience)}
              </p>
            </div>

            {/* 6-Language Switcher Pills */}
            <div className="pt-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-slate-400" /> {t('footer', 'multiLangEdition', 'Multi-Language Edition')}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {supportedLanguages.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLanguage(l.code)}
                    style={currentLang === l.code ? { backgroundColor: primary, borderColor: primary } : { borderColor: line }}
                    className={`min-h-[38px] sm:min-h-[32px] px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                      currentLang === l.code ? 'text-white' : 'bg-white text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {l.nativeName}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* HealthSakhi navigation */}
          <div>
            <h4 style={{ color: deep }} className={headingClass}>{BRAND_NAME}</h4>
            <ul className="space-y-3 text-sm font-medium">
              <li><button type="button" onClick={(e) => handleScrollTo(e, 'home')} className={linkClass}>{t('nav', 'home', 'Home')}</button></li>
              <li><button type="button" onClick={(e) => handleScrollTo(e, 'library')} className={linkClass}>{t('nav', 'healthLibrary', 'Health Library')}</button></li>
              <li><button type="button" onClick={() => (onNavigate ? onNavigate('/category/symptoms') : (window.location.href = '/category/symptoms'))} className={linkClass}>{t('chat', 'title', 'Clinical Chat Assistant')}</button></li>
              <li><button type="button" onClick={() => (onNavigate ? onNavigate('/workflow/describe-symptoms') : (window.location.href = '/workflow/describe-symptoms'))} className={linkClass}>{t('landing', 'howItWorksLink', 'How HealthSakhi works')}</button></li>
              <li><button type="button" onClick={(e) => handleScrollTo(e, 'founder-audio')} className={linkClass}>{t('landing', 'founderAudioLink', 'Listen to the Founder audio')}</button></li>
              <li><button type="button" onClick={(e) => handleScrollTo(e, 'founder')} className={linkClass}>{t('landing', 'aboutFounderLink', 'About the Founder')}</button></li>
            </ul>
          </div>

          {/* Privacy & Governance */}
          <div>
            <h4 style={{ color: deep }} className={headingClass}>{t('footer', 'legalTitle', 'Privacy & Trust')}</h4>
            <ul className="space-y-3 text-sm font-medium">
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenPrivacyCentre ? onOpenPrivacyCentre() : handleScrollTo(null, 'privacy-dpdp'))}
                  className={linkClass}
                >
                  {tx("My Privacy Centre (Data Rights)")}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenPolicies ? onOpenPolicies('privacy-policy') : onNavigate && onNavigate('/policies'))}
                  className={linkClass}
                >
                  {tx("Privacy, Terms & 15 Policies")}
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenDisclaimer} className={linkClass}>
                  {t('landing', 'medicalDisclaimerLink', 'Medical Disclaimer')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenPolicies ? onOpenPolicies('terms-of-use') : onNavigate && onNavigate('/policies/terms-of-use'))}
                  className={linkClass}
                >
                  {t('landing', 'termsLink', 'Terms & Conditions')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenPolicies ? onOpenPolicies('dpdp-consent-notice') : onNavigate && onNavigate('/policies/dpdp-consent-notice'))}
                  className={linkClass}
                >
                  {t('footer', 'dpdpAct', 'DPDP Act 2023 Compliance')}
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenAgeGate} className={linkClass}>
                  {t('footer', 'patientPrivacy', 'Age & Family Verification')}
                </button>
              </li>
              <li>
                <a href={`mailto:${COMPANY_INFO.grievanceEmail}`} className={linkClass}>
                  {t('footer', 'ethicalAI', 'Grievance Redressal')}
                </a>
              </li>
              <li>
                <button type="button" onClick={(e) => handleScrollTo(e, 'patient-feedback')} className={linkClass}>
                  {t('feedback', 'title', 'Patient Quality Feedback')}
                </button>
              </li>
            </ul>
          </div>

          {/* Portals & Emergency */}
          <div>
            <h4 style={{ color: deep }} className={headingClass}>{t('footer', 'clinicalTitle', 'Portals & Emergency')}</h4>
            <ul className="space-y-3 text-sm font-medium">
              <li>
                <button
                  type="button"
                  onClick={goToLogin}
                  style={{ color: primary }}
                  className="hover:underline text-left flex items-center gap-1 font-semibold py-0.5 cursor-pointer"
                >
                  {t('footer', 'patientDashboard', 'Patient Dashboard')} <ExternalLink className="w-3 h-3" />
                </button>
              </li>
              <li>
                <button type="button" onClick={goToLogin} className={`${linkClass} flex items-center gap-1`}>
                  {t('footer', 'adminPortal', 'Clinical Admin Portal')} <ExternalLink className="w-3 h-3" />
                </button>
              </li>
              <li>
                <button type="button" onClick={goToLogin} className={linkClass}>
                  {t('nav', 'signIn', 'Doctor / Staff Sign In')}
                </button>
              </li>
              <li className="pt-2 text-[#963a2c] font-semibold space-y-2">
                <span className="block text-[12px]">
                  {t('landing', 'emergencyLine', 'Emergency? Seek immediate medical care.')}
                </span>
                <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                  <span>{t('landing', 'country', 'Country')}</span>
                  <select
                    value={emergencyNumber}
                    onChange={(e) => setEmergencyNumber(e.target.value)}
                    style={{ borderColor: line }}
                    className="flex-1 min-w-0 text-[11px] rounded-md border bg-white px-1.5 py-1 text-slate-800"
                  >
                    {EMERGENCY_NUMBERS.map((n) => (
                      <option key={n.value} value={n.value}>{tx(n.label)}</option>
                    ))}
                  </select>
                </label>
                <a
                  href={`tel:${emergencyNumber}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#a52a2a] text-white text-xs font-bold hover:opacity-95"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {t('landing', 'call', 'Call')} {emergencyNumber}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Sub-footer */}
        <div className="pt-7 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="text-center lg:text-left">
            © {new Date().getFullYear()} {BRAND_NAME}. {t('footer', 'allRightsReserved', 'All rights reserved.')} · {tx(FOUNDER_INFO.name) || BRAND.founderCredit}
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-6 text-center sm:text-left">
            <span>{tx(COMPANY_INFO.compliance)}</span>
            <span>{t('footer', 'madeWith', 'Made with')} <Heart className="w-3.5 h-3.5 text-rose-500 inline fill-rose-500" /> {t('footer', 'forIndia', 'for India & the World')}</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
