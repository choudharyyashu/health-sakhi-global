import React, { useState, useRef, useEffect } from 'react';
import {
  User,
  ChevronDown,
  Menu,
  X,
  Home,
  AlertTriangle,
  Check
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { BRAND } from '../config/brand';
import MaintenanceBanner from './common/MaintenanceBanner';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

// HealthSakhi masthead (v4 web design): centred brand with a lotus on each
// side, tagline below, and the navigation spread across the full width.
const LOTUS_SRC = '/assets/healthsakhi/lotus.png';

const primary = 'var(--theme-primary, #2E8B57)';
const deep = 'var(--theme-primary-hover, #247147)';
const soft = 'var(--theme-soft-bg, #eaf6f2)';
const line = 'var(--theme-border, #b5d6ce)';

export default function Header({ onNavigate, onOpenDisclaimer, compactNav = false }) {
  const { currentLang, setLanguage, supportedLanguages, t, tx } = useLanguage();
  const { user, logout } = useAuth();
  const { accentTheme, setAccentTheme, accentThemes } = useTheme();
  const [activeNav, setActiveNav] = useState('home');
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(120);

  const headerRef = useRef(null);

  const navItems = compactNav
    ? [{ id: 'home', label: t('nav', 'home', 'Home'), isHome: true }]
    : [
        { id: 'home', label: t('nav', 'home', 'Home'), isHome: true },
        { id: 'search-area', label: t('nav', 'healthSearch', 'Health Search') },
        { id: 'library', label: t('nav', 'healthLibrary', 'Health Library') },
        { id: 'about', label: t('nav', 'aboutUs', 'About Us') },
      ];

  useEffect(() => {
    function handleClickOutside(e) {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setLangDropdownOpen(false);
        setThemeDropdownOpen(false);
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keep the spacer under the fixed header equal to the header's real height.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return undefined;
    const update = () => {
      const h = el.offsetHeight;
      setHeaderHeight(h);
      // Anchored scrolls (scrollIntoView) stop below the fixed header.
      document.documentElement.style.scrollPaddingTop = `${h}px`;
    };
    update();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update);
      return () => window.removeEventListener('resize', update);
    }
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scrollToChat = () => {
    const chatSection = document.getElementById('chat-assistant') || document.getElementById('search-section');
    const inlineChat = document.getElementById('inline-category-chatboard');
    const categoriesEl = document.getElementById('categories');

    if (!chatSection && !inlineChat && categoriesEl) {
      const symptomsTab = categoriesEl.querySelector('[role="tab"]');
      if (symptomsTab) symptomsTab.click();
    }

    const scrollTarget = chatSection || categoriesEl || inlineChat;
    if (scrollTarget) {
      scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => {
        const chatContainer =
          document.getElementById('chat-assistant') ||
          document.getElementById('inline-category-chatboard') ||
          scrollTarget;
        const input =
          chatContainer.querySelector('input[type="text"], input:not([type="file"]):not([type="hidden"]), textarea') ||
          document.querySelector('input[placeholder*="symptom"], input[type="text"]');
        if (input) input.focus({ preventScroll: true });
      }, 450);
    }
  };

  const handleNavClick = (id) => {
    setActiveNav(id);
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (id === 'search-area') {
      const hero = document.getElementById('search-area');
      if (hero) {
        hero.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const input = hero.querySelector('input');
        if (input) setTimeout(() => input.focus({ preventScroll: true }), 400);
        return;
      }
      scrollToChat();
      return;
    }
    if (id === 'chat-assistant' || id === 'search-section') {
      scrollToChat();
      return;
    }
    if (id === 'library') {
      const el = document.getElementById('library') || document.getElementById('categories');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (id === 'about' || id === 'for-doctors') {
      const el = document.getElementById('about') || document.getElementById('founder');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (id === 'contact') {
      const el = document.querySelector('footer');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const goToLogin = () => (onNavigate ? onNavigate('/login') : (window.location.pathname = '/login'));

  const navLinkClass = (id) =>
    `text-[12px] xl:text-[13px] font-semibold whitespace-nowrap py-1 cursor-pointer transition-colors ${
      activeNav === id ? '' : 'text-slate-800 hover:opacity-80'
    }`;

  // Language dropdown (shared by desktop row and compact mobile row)
  const languageControl = (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setLangDropdownOpen(!langDropdownOpen);
          setThemeDropdownOpen(false);
        }}
        className="flex items-center gap-0.5 text-[12px] xl:text-[13px] font-semibold text-slate-800 py-1 cursor-pointer"
        title={tx("Select language")}
        aria-label={tx("Select language")}
      >
        <span>{currentLang}</span>
        <ChevronDown className="w-3 h-3" />
      </button>

      {langDropdownOpen && (
        <div className="absolute right-0 mt-1.5 w-48 bg-white rounded-2xl shadow-xl border border-slate-200 p-1.5 z-50 text-xs animate-in fade-in duration-150">
          {supportedLanguages.map(l => (
            <button
              key={l.code}
              data-lang={l.code}
              onClick={() => {
                setLanguage(l.code);
                setLangDropdownOpen(false);
              }}
              style={currentLang === l.code ? { backgroundColor: soft, color: deep } : undefined}
              className={`w-full text-left px-2.5 py-2 rounded-xl font-medium cursor-pointer flex items-center justify-between transition-colors ${
                currentLang === l.code ? 'font-bold' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{l.nativeName}</span>
              <span className="text-[10px] text-slate-400 uppercase">{l.code}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  // "Change Colour" dropdown backed by the existing theme system
  const themeControl = (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setThemeDropdownOpen(!themeDropdownOpen);
          setLangDropdownOpen(false);
        }}
        style={{ borderColor: line, color: primary, backgroundColor: soft }}
        className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-[12px] font-semibold cursor-pointer whitespace-nowrap"
        title={tx("Change Colour")}
        aria-label={tx("Change Theme")}
        aria-expanded={themeDropdownOpen}
      >
        <span className="w-[13px] h-[13px] rounded-full shrink-0 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.13)]" style={{ backgroundColor: primary }} />
        <span className="hidden sm:inline">{t('nav', 'changeColour', 'Change Colour')}</span>
        <ChevronDown className="w-3 h-3 shrink-0" />
      </button>

      {themeDropdownOpen && (
        <div className="absolute right-0 mt-2 w-[190px] bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50 text-xs animate-in fade-in duration-150">
          {Object.values(accentThemes).map((item) => {
            const isActive = accentTheme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setAccentTheme(item.id);
                  setThemeDropdownOpen(false);
                }}
                aria-pressed={isActive}
                style={isActive ? { backgroundColor: soft } : undefined}
                className={`w-full text-left px-2.5 py-2 rounded-lg cursor-pointer flex items-center justify-between transition-colors ${
                  isActive ? 'text-slate-900 font-bold' : 'text-slate-700 hover:bg-slate-50 font-medium'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className="w-4 h-4 rounded-full border border-black/10 shrink-0"
                    style={{ backgroundColor: item.primary }}
                  />
                  <span>{tx(item.label)}</span>
                </span>
                {isActive && <Check className="w-3.5 h-3.5 text-slate-800 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  // Sign in button, or account dropdown when signed in
  const authControl = user ? (
    <div className="relative">
      <button
        type="button"
        onClick={() => setUserDropdownOpen(!userDropdownOpen)}
        style={{ backgroundColor: primary }}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[9px] text-white text-[12px] font-bold cursor-pointer"
      >
        <User className="w-3.5 h-3.5" />
        <span className="max-w-[90px] truncate">{user.name || tx("Account")}</span>
        <ChevronDown className="w-3 h-3" />
      </button>

      {userDropdownOpen && (
        <div className="absolute right-0 mt-1.5 w-44 bg-white rounded-2xl shadow-xl border border-slate-200 p-1.5 z-50 text-xs animate-in fade-in duration-150">
          <div className="px-3 py-2 border-b border-slate-100">
            <p className="font-bold text-slate-900 truncate">{user.name}</p>
            <p className="text-[10px] text-slate-500 truncate">{user.email || user.role}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setUserDropdownOpen(false);
              onNavigate(user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
            }}
            className="w-full text-left px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-50 font-semibold transition-colors cursor-pointer"
          >
            {tx("My Dashboard")}
          </button>
          <button
            type="button"
            onClick={() => {
              setUserDropdownOpen(false);
              if (logout) logout();
              if (onNavigate) onNavigate('/');
            }}
            className="w-full text-left px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 font-semibold transition-colors cursor-pointer"
          >
            {tx("Sign Out")}
          </button>
        </div>
      )}
    </div>
  ) : (
    <button
      type="button"
      onClick={goToLogin}
      style={{ backgroundColor: primary }}
      className="px-2.5 py-1.5 rounded-[9px] text-white text-[12px] font-bold cursor-pointer whitespace-nowrap"
    >
      {t('nav', 'signIn', 'Sign In')}
    </button>
  );

  return (
    <>
      <header
        ref={headerRef}
        style={{ borderColor: line }}
        className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-white to-[#fffcfd] border-b shadow-[0_2px_12px_rgba(0,0,0,0.03)]"
      >
        <MaintenanceBanner />
        <div className="relative w-full max-w-[1260px] mx-auto px-2 sm:px-4 pt-2.5 sm:pt-3.5 pb-1.5 sm:pb-2.5 flex flex-col items-center gap-1.5 sm:gap-2.5">

          {/* Centred brand masthead */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center justify-center gap-2 sm:gap-3 text-center cursor-pointer select-none"
            aria-label={`${BRAND.name} – ${t('nav', 'home', 'Home')}`}
          >
            <img src={LOTUS_SRC} alt="" aria-hidden="true" className="w-8 sm:w-[46px] lg:w-[51px] h-auto aspect-square object-cover rounded-full shrink-0" />
            <span className="flex flex-col items-center">
              <span
                style={{ color: deep }}
                className="block text-[26px] sm:text-[36px] lg:text-[42px] font-semibold tracking-[-1.2px] leading-[1.03]"
              >
                {BRAND.name}
              </span>
              <small className="block text-[9px] sm:text-[11px] lg:text-xs font-medium text-slate-800 mt-1 whitespace-nowrap">
                {tx(BRAND.tagline)}
              </small>
            </span>
            <img src={LOTUS_SRC} alt="" aria-hidden="true" className="w-8 sm:w-[46px] lg:w-[51px] h-auto aspect-square object-cover rounded-full shrink-0" />
          </button>

          {/* Mobile/Tablet hamburger (below lg) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden absolute right-2 top-3 sm:top-5 p-1.5 text-slate-700 rounded-xl hover:bg-slate-100 transition-colors"
            aria-label={tx("Toggle Navigation Menu")}
          >
            {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>

          {/* Desktop navigation spread across the full width (lg and up) */}
          <nav className="hidden lg:flex w-full items-center justify-between gap-3 px-1 pt-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                style={activeNav === item.id ? { color: primary } : undefined}
                className={navLinkClass(item.id)}
              >
                {tx(item.label)}
              </button>
            ))}
            {themeControl}
            {!compactNav && (
              <button
                type="button"
                onClick={() => handleNavClick('contact')}
                style={activeNav === 'contact' ? { color: primary } : undefined}
                className={navLinkClass('contact')}
              >
                {t('nav', 'contact', 'Contact')}
              </button>
            )}
            {onOpenDisclaimer && (
              <button
                type="button"
                onClick={onOpenDisclaimer}
                className="flex items-center gap-1 text-[12px] xl:text-[13px] font-semibold text-slate-800 hover:opacity-80 cursor-pointer"
                title={tx("View Healthcare Disclaimer")}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                <span>{t('nav', 'disclaimer', 'Disclaimer')}</span>
              </button>
            )}
            {languageControl}
            {authControl}
          </nav>

          {/* Compact controls row (below lg) */}
          <div className="lg:hidden w-full flex items-center justify-between gap-2 px-1">
            {themeControl}
            <div className="flex items-center gap-3">
              {languageControl}
              {authControl}
            </div>
          </div>

          {/* Mobile/Tablet Menu Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden absolute left-0 right-0 top-full max-h-[70vh] overflow-y-auto px-2 py-3 border-y border-slate-200 space-y-3 bg-white shadow-lg">
              <div className="grid grid-cols-1 gap-1">
                {(compactNav ? navItems : [...navItems, { id: 'contact', label: t('nav', 'contact', 'Contact') }]).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleNavClick(item.id);
                    }}
                    style={activeNav === item.id ? { backgroundColor: soft, color: deep } : undefined}
                    className={`w-full text-left px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all flex items-center gap-2 ${
                      activeNav === item.id ? 'font-bold' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {item.isHome && <Home className="w-4 h-4" style={{ color: primary }} />}
                    <span>{tx(item.label)}</span>
                  </button>
                ))}
              </div>

              {!user && (
                <div className="px-4">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      goToLogin();
                    }}
                    style={{ color: primary }}
                    className="text-xs font-black hover:underline"
                  >
                    {tx("Sign In →")}
                  </button>
                </div>
              )}

              {onOpenDisclaimer && (
                <div className="px-4 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenDisclaimer();
                    }}
                    className="w-full py-2 px-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>{tx("Clinical Disclaimer & Educational Scope")}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>
      <div style={{ height: headerHeight }} aria-hidden="true" />
    </>
  );
}
