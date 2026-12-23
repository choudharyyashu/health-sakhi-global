import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, LogOut, Menu, PhoneCall, Settings, X } from 'lucide-react';
import ThemeToggle from '../common/ThemeToggle';
import LanguageSelector from '../common/LanguageSelector';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

export default function WorkspaceTopBar({
  activeCategory,
  onSelectCategory,
  onOpenMobileSidebar,
  activeView,
  user,
  onOpenProfile,
  onLogout
}) {
  const { isDark } = useTheme();
  const { t, tx } = useLanguage();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getCategoryName = (cat) => {
    if (!cat) return '';
    return cat.title || t('categoryNames', cat.id, cat.name);
  };

  return (
    <header
      className={`sticky top-0 z-30 h-14 backdrop-blur-md border-b px-2.5 sm:px-6 lg:px-8 flex items-center justify-between transition-colors duration-200 w-full max-w-full ${
        isDark
          ? 'bg-[#080D1A]/95 border-slate-800 text-slate-100'
          : 'bg-white/80 border-emerald-200/80 text-slate-800'
      }`}
    >
      
      {/* Left: Mobile Toggle & Category Pill */}
      <div className="flex items-center gap-1.5 xs:gap-2.5 min-w-0 flex-1 overflow-hidden mr-1.5 sm:mr-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          aria-label={tx("Open sidebar")}
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Minimalist Breadcrumb / Focused Mode Pill */}
        <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
          {activeView === 'library' ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 xs:px-3 py-1 rounded-full bg-[#EBF5F0] dark:bg-slate-800 text-[#059669] dark:text-emerald-300 border border-emerald-200 dark:border-slate-700 text-xs font-semibold truncate max-w-full">
              <span>{t('dashboard', 'personalHealthLibrary', 'Personal Health Library')}</span>
            </span>
          ) : activeCategory ? (
            <div className="inline-flex items-center gap-1.5 xs:gap-2 px-2.5 xs:px-3 py-1 rounded-full bg-white dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 border border-emerald-200/90 dark:border-slate-700 text-xs font-medium shadow-2xs min-w-0 max-w-full">
              <span className={`w-2 h-2 rounded-full ${activeCategory.dotColor} shrink-0`} />
              <span className="text-slate-500 dark:text-slate-400 text-[10.5px] xs:text-[11px] font-normal shrink-0 hidden xs:inline">{t('dashboard', 'focused', 'Focused:')}</span>
              <span className="font-bold text-slate-900 dark:text-white truncate">{getCategoryName(activeCategory)}</span>
              <button
                type="button"
                onClick={() => onSelectCategory && onSelectCategory(null)}
                className="ml-0.5 p-0.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors shrink-0"
                title={tx("Clear category focus")}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 xs:gap-2 px-2.5 xs:px-3 py-1 rounded-full bg-white dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 border border-emerald-200/80 dark:border-slate-700 text-xs font-medium shadow-2xs min-w-0 max-w-full">
              <span className="w-2 h-2 rounded-full bg-gradient-to-tr from-[#059669] to-[#0F766E] shrink-0" />
              <span className="text-slate-500 dark:text-slate-400 text-[10.5px] xs:text-[11px] font-normal shrink-0 hidden xs:inline">{t('dashboard', 'triageMode', 'Guidance Mode:')}</span>
              <span className="font-bold text-slate-900 dark:text-white truncate text-xs">{t('dashboard', 'allCategories', 'All Categories / General')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Right: Language Selector, Theme Toggle & Emergency Helpline Pill */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Dynamic 6-Language Selector */}
        <LanguageSelector align="right" />

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Emergency Helpline Pill */}
        <a
          href="tel:112"
          className="inline-flex items-center gap-1 px-2 xs:px-2.5 sm:px-3 py-1 rounded-full bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 border border-red-200/80 dark:border-red-900/60 text-xs font-semibold transition-colors cursor-pointer shadow-2xs shrink-0"
          title={tx("Emergency Helplines: 102 (Ambulance), 112 (National Emergency)")}
        >
          <PhoneCall className="w-3.5 h-3.5 text-red-500 dark:text-red-400 shrink-0" />
          <span className="hidden sm:inline">{t('dashboard', 'emergencyHelpline', 'Emergency: 102 / 112')}</span>
          <span className="sm:hidden font-bold">112</span>
        </a>

        {/* Profile & Logout Menu (Top-Right Corner) */}
        <div className="relative shrink-0" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => setProfileMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full border border-emerald-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer shadow-2xs"
            title={t('dashboard', 'profileSettings', 'Profile & Settings')}
          >
            <span className="w-6 h-6 rounded-full bg-[#EBF5F0] dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[#059669] dark:text-emerald-300 flex items-center justify-center text-[11px] font-bold shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : (user?.email ? user.email.charAt(0).toUpperCase() : 'U')}
            </span>
            <span className="hidden md:inline max-w-[110px] truncate">
              {user?.name || tx("Patient Account")}
            </span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${profileMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {profileMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-52 bg-white dark:bg-[#0B132B] rounded-2xl shadow-xl border border-emerald-100 dark:border-slate-800 p-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                <p className="font-bold text-slate-900 dark:text-white truncate">{user?.name || tx("Patient Account")}</p>
                {user?.email && <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>}
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  if (onOpenProfile) onOpenProfile();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 mt-1 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-[#EBF5F0] dark:hover:bg-slate-800 font-semibold transition-colors cursor-pointer text-left"
              >
                <Settings className="w-3.5 h-3.5 text-[#059669]" />
                <span>{t('dashboard', 'profileSettings', 'Profile & Settings')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  if (onLogout) onLogout();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold transition-colors cursor-pointer text-left"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t('nav', 'signOut', 'Sign Out')}</span>
              </button>
            </div>
          )}
        </div>
      </div>

    </header>
  );
}
