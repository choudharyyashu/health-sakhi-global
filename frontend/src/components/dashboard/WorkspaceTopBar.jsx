import React from 'react';
import { Menu, PhoneCall, Sparkles, X } from 'lucide-react';
import ThemeToggle from '../common/ThemeToggle';
import LanguageSelector from '../common/LanguageSelector';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

export default function WorkspaceTopBar({
  activeCategory,
  onSelectCategory,
  onOpenMobileSidebar,
  activeView
}) {
  const { isDark } = useTheme();
  const { t } = useLanguage();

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
          aria-label="Open sidebar"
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
                title="Clear category focus"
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
          title="Emergency Helplines: 102 (Ambulance), 112 (National Emergency)"
        >
          <PhoneCall className="w-3.5 h-3.5 text-red-500 dark:text-red-400 shrink-0" />
          <span className="hidden sm:inline">{t('dashboard', 'emergencyHelpline', 'Emergency: 102 / 112')}</span>
          <span className="sm:hidden font-bold">112</span>
        </a>
      </div>

    </header>
  );
}
