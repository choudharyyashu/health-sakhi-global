import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  LayoutDashboard,
  UploadCloud,
  BookOpen,
  Cpu,
  Users,
  Settings,
  LayoutGrid,
  Menu,
  X,
  Bell,
  Search,
  ExternalLink,
  ChevronDown,
  LogOut,
  User,
  ShieldCheck,
  Activity,
  CheckCircle2,
  AlertCircle,
  CheckCheck,
  Trash2
} from 'lucide-react';
import { useAdminStore } from '../store/adminStore';
import ThemeToggle from '../../components/common/ThemeToggle';
import LanguageSelector from '../../components/common/LanguageSelector';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import HealthOrbitLogo from '../../components/common/HealthOrbitLogo';
import { BRAND } from '../../config/brand';
import { useAdminSession } from '../hooks/useAdminSession';
import { formatAdminTime } from '../utils/adminTime';

// Screens
import DashboardScreen from '../screens/DashboardScreen';
import UploadDocumentScreen from '../screens/UploadDocumentScreen';
import DocumentLibraryScreen from '../screens/DocumentLibraryScreen';
import AIManagementScreen from '../screens/AIManagementScreen';
import EmergencyRuleManagerScreen from '../screens/EmergencyRuleManagerScreen';
import LanguageApprovalManagerScreen from '../screens/LanguageApprovalManagerScreen';
import ContentVersionHistoryScreen from '../screens/ContentVersionHistoryScreen';
import UserManagementScreen from '../screens/UserManagementScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import SettingsScreen from '../screens/SettingsScreen';

const READ_NOTIFICATIONS_KEY = 'healthsakhi_admin_read_notifications_v1';

/** Which switch in Settings > Notifications an event belongs to. Other events are always shown. */
function notificationSwitch(act) {
  if (act.category === 'User Registration') return 'newUserRegistrations';
  if (act.category === 'System Health') return 'aiLatencySpikes';
  if (/document|indexed/i.test(act.action)) return 'documentProcessingAlerts';
  return null;
}

function getNotificationRoute(act) {
  const text = `${act?.action || ''} ${act?.category || ''}`.toLowerCase();
  if (text.includes('user') || text.includes('role') || text.includes('password')) return 'users';
  if (text.includes('categor')) return 'categories';
  // AI Management temporarily hidden until AI key is enabled
  // if (text.includes('ai') || text.includes('model') || text.includes('config') || text.includes('embed')) return 'ai';
  if (text.includes('setting') || text.includes('emergency') || text.includes('rule')) return 'settings';
  if (text.includes('language') || text.includes('translat')) return 'language-approvals';
  if (text.includes('version') || text.includes('rollback')) return 'version-history';
  if (text.includes('upload') || text.includes('doc') || text.includes('approv') || text.includes('archiv') || text.includes('reindex')) return 'library';
  return 'dashboard';
}

export default function AdminLayout({ activeScreen, setActiveScreen, onExitToLanding, onSessionEnd }) {
  useAdminSession(onSessionEnd);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [clearingNotifications, setClearingNotifications] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState(() => {
    try {
      const raw = window.localStorage.getItem(READ_NOTIFICATIONS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [toastMessage, setToastMessage] = useState(null);
  const notificationRef = useRef(null);

  const { isDark } = useTheme();
  const { user, logout } = useAuth();
  const { settings, aiReadinessScore, activities, clearActivities } = useAdminStore();
  const { t, currentLang } = useLanguage();

  const recentNotifications = useMemo(
    () => activities.filter((act) => settings.notifications[notificationSwitch(act)] !== false).slice(0, 15),
    [activities, settings.notifications]
  );
  const readIdSet = useMemo(() => new Set(readNotificationIds), [readNotificationIds]);
  const unreadCount = useMemo(
    () => recentNotifications.filter((act) => act?.id && !readIdSet.has(act.id)).length,
    [recentNotifications, readIdSet]
  );

  const persistReadIds = (ids) => {
    const trimmed = ids.slice(-200);
    setReadNotificationIds(trimmed);
    try {
      window.localStorage.setItem(READ_NOTIFICATIONS_KEY, JSON.stringify(trimmed));
    } catch {
      // Ignore storage errors
    }
  };

  const handleMarkAllRead = () => {
    const allIds = recentNotifications.map((act) => act?.id).filter(Boolean);
    const merged = Array.from(new Set([...readNotificationIds, ...allIds]));
    persistReadIds(merged);
  };

  const handleNotificationClick = (act) => {
    if (act?.id && !readIdSet.has(act.id)) {
      persistReadIds([...readNotificationIds, act.id]);
    }
    const targetScreen = getNotificationRoute(act);
    handleNavClick(targetScreen);
    setNotificationOpen(false);
  };

  const handleClearNotifications = async () => {
    if (clearingNotifications || recentNotifications.length === 0) return;
    setClearingNotifications(true);
    const res = await clearActivities();
    setClearingNotifications(false);
    if (res?.ok === false) {
      showToast(res.error || 'Failed to clear notifications.');
      return;
    }
    persistReadIds([]);
    showToast('Notifications cleared.');
  };

  useEffect(() => {
    if (!notificationOpen) return undefined;
    const onPointerDown = (e) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setNotificationOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setNotificationOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [notificationOpen]);

  const displayName = user?.name || user?.email || 'Admin';
  const displayEmail = user?.email;
  const displayAvatar = displayName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  // Exactly 6 menus as strictly required
  const navigationItems = [
    { id: 'dashboard', label: t('admin', 'dashboard', 'Dashboard'), icon: LayoutDashboard },
    { id: 'upload', label: t('admin', 'upload', 'Upload Document'), icon: UploadCloud },
    { id: 'library', label: t('admin', 'library', 'Document Library'), icon: BookOpen },
    // Temporarily hidden until AI key is enabled
    // { id: 'ai', label: t('admin', 'ai', 'AI Management'), icon: Cpu },
    { id: 'users', label: t('admin', 'users', 'User Management'), icon: Users },
    { id: 'categories', label: t('admin', 'categories', 'Categories'), icon: LayoutGrid },
    { id: 'settings', label: t('admin', 'settings', 'Settings'), icon: Settings },
    { id: 'emergency-rules', label: t('admin', 'emergencyRules', 'Emergency Rules'), icon: Settings },
    { id: 'language-approvals', label: t('admin', 'languageApprovals', 'Language Approvals'), icon: Settings },
    { id: 'version-history', label: t('admin', 'contentVersions', 'Content Versions'), icon: Settings }
  ];

  const handleNavClick = (id) => {
    setActiveScreen(id);
    setMobileMenuOpen(false);
    window.location.hash = `#admin/${id}`;
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  return (
    <div className={`h-screen w-full flex flex-col font-sans selection:bg-emerald-100 selection:text-emerald-900 transition-colors duration-200 overflow-hidden ${
      isDark ? 'bg-[#080D1A] text-slate-100' : 'bg-[#F8FAF9] text-slate-900'
    }`}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-[#059669] text-white px-5 py-3 rounded-2xl shadow-2xl border border-emerald-400/30 text-xs sm:text-sm font-semibold animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Admin Wrapper */}
      <div className="flex flex-1 h-full overflow-hidden">

        {/* SIDEBAR (Desktop) - Fixed/Stuck, will never scroll with dashboard */}
        <aside
          className={`hidden md:flex flex-col border-r transition-all duration-300 z-30 shrink-0 h-full select-none ${
            isDark ? 'bg-[#0B132B] border-slate-800' : 'bg-white border-emerald-200/80'
          } ${
            sidebarCollapsed ? 'w-[76px]' : 'w-[260px]'
          }`}
        >
          {/* Sidebar Header: Logo & Branding */}
          <div className={`h-[68px] px-4 border-b flex items-center justify-between ${
            isDark ? 'border-slate-800' : 'border-emerald-200/80'
          }`}>
            <div
              onClick={() => handleNavClick('dashboard')}
              className="flex items-center gap-2.5 cursor-pointer overflow-hidden"
            >
              {/* HealthSakhi Official Emblem */}
              <HealthOrbitLogo className="w-8 h-8" idPrefix="admin-logo" />

              {!sidebarCollapsed && (
                <div className="flex flex-col leading-none">
                  <div className="flex items-center">
                    <span className={`text-[16px] font-black tracking-tight ${isDark ? 'text-white' : 'text-[#059669]'}`}>{BRAND.prefix}</span>
                  </div>
                  <span className="text-[9px] font-bold text-[#059669] tracking-wider uppercase mt-1">
                    {t('admin', 'adminConsole', 'ADMIN CONSOLE')}
                  </span>
                </div>
              )}
            </div>

            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className={`p-1 rounded-lg transition-colors ${
                isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-400 hover:text-[#059669] hover:bg-emerald-50'
              }`}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>

          {/* Sidebar Navigation: EXACTLY 6 Menus */}
          <div className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto">
            {!sidebarCollapsed && (
              <div className="px-3 pb-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                {t('admin', 'coreNav', 'Core Navigation')}
              </div>
            )}

            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#059669] to-[#047857] text-white shadow-md shadow-emerald-900/15'
                      : isDark
                        ? 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                        : 'text-slate-600 hover:text-[#059669] hover:bg-[#EBF5F0]/70'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                  {!sidebarCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                  {!sidebarCollapsed && isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white"></span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Sidebar Footer: Theme Toggle & Admin Profile Dropdown */}
          <div className={`p-3 border-t space-y-2 ${
            isDark ? 'border-slate-800 bg-[#0B132B]' : 'border-emerald-200/80 bg-[#F8FAF9]'
          }`}>
            {/* Theme Toggle in Admin Sidebar */}
            <div className="pb-1">
              <ThemeToggle variant={sidebarCollapsed ? 'topbar' : 'sidebar'} />
            </div>

            {/* AI Status Badge */}
            {!sidebarCollapsed && (
              <div className={`px-3 py-2 rounded-xl flex items-center justify-between text-xs border ${
                isDark ? 'bg-slate-800/60 border-slate-700/80' : 'bg-[#EBF5F0] border-emerald-200/80'
              }`}>
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span className={`text-[11px] font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {t('admin', 'aiReadiness', 'AI Readiness')}
                  </span>
                </div>
                <span className="text-[11px] font-black text-[#059669] dark:text-emerald-400">{aiReadinessScore}%</span>
              </div>
            )}
          </div>
        </aside>

        {/* MOBILE DRAWER */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            ></div>
            <div className={`relative w-[280px] h-full flex flex-col z-10 shadow-2xl transition-colors duration-200 ${
              isDark ? 'bg-[#0B132B] text-slate-100' : 'bg-white text-slate-800'
            }`}>
              <div className={`h-[64px] px-4 border-b flex items-center justify-between ${
                isDark ? 'border-slate-800' : 'border-emerald-200/80'
              }`}>
                <div className="flex items-center gap-2">
                  <HealthOrbitLogo className="w-8 h-8" idPrefix="admin-mobile-logo" />
                  <div className="flex items-center gap-1.5">
                    <span className={`font-black ${isDark ? 'text-white' : 'text-[#059669]'}`}>{BRAND.prefix}</span>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-2 transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-400 hover:text-slate-700'}`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeScreen === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-all ${
                        isActive
                          ? 'bg-[#059669] text-white shadow-md'
                          : isDark
                            ? 'text-slate-300 hover:bg-slate-800'
                            : 'text-slate-700 hover:bg-[#EBF5F0]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className={`p-4 border-t space-y-2.5 ${
                isDark ? 'border-slate-800 bg-[#0B132B]' : 'border-emerald-200/80 bg-[#F8FAF9]'
              }`}>
                <ThemeToggle variant="sidebar" />
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onExitToLanding();
                  }}
                  className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl font-bold text-xs ${
                    isDark ? 'bg-slate-800 text-emerald-400' : 'bg-[#EBF5F0] text-[#059669]'
                  }`}
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Back to Live Website</span>
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (logout) logout();
                    onExitToLanding();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl font-bold text-xs text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MAIN CONTENT AREA */}
        <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
          
          {/* Top Admin Header Bar */}
          <header className={`h-[68px] border-b px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-3 shrink-0 z-20 shadow-2xs transition-colors duration-200 ${
            isDark ? 'bg-[#0B132B] border-slate-800' : 'bg-white border-emerald-200/80'
          }`}>
            {/* Left: Mobile hamburger + Screen title */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className={`md:hidden shrink-0 p-2 -ml-1 transition-colors ${
                  isDark ? 'text-slate-300 hover:text-white' : 'text-slate-500 hover:text-[#059669]'
                }`}
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="min-w-0">
                <h1 className={`text-xs min-[360px]:text-sm sm:text-lg leading-tight font-black capitalize line-clamp-2 lg:line-clamp-1 ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}>
                  {navigationItems.find(i => i.id === activeScreen)?.label || t('admin', 'dashboard', 'Dashboard')}
                </h1>
                <div className="text-[11px] font-medium text-slate-400 hidden lg:block truncate">
                  {t('admin', 'subBanner', 'HealthSakhi Healthcare SaaS • Knowledge Engineering')}
                </div>
              </div>
            </div>

            {/* Right: Quick actions, ThemeToggle, notifications, live site button */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              
              {/* Language Selector in Header (short code on phones) */}
              <LanguageSelector compact className="sm:hidden" />
              <LanguageSelector className="hidden sm:block" />

              {/* Theme Toggle in Header */}
              <ThemeToggle variant="topbar" />

              {/* Back to Website Pill Button (on phones it is in the profile menu) */}
              <button
                onClick={onExitToLanding}
                className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold transition-colors cursor-pointer ${
                  isDark
                    ? 'border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-emerald-400'
                    : 'border-emerald-200 hover:border-[#059669] bg-[#EBF5F0] hover:bg-emerald-100/80 text-[#059669]'
                }`}
                title="Return to public landing page"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden lg:inline whitespace-nowrap">{t('admin', 'viewWebsite', 'View Website')}</span>
              </button>

              {/* Notification Bell */}
              <div className="relative" ref={notificationRef}>
                <button
                  type="button"
                  onClick={() => setNotificationOpen((prev) => !prev)}
                  aria-label={t('admin', 'sysNotifications', 'System Notifications')}
                  aria-expanded={notificationOpen}
                  className={`p-2 rounded-full border transition-colors relative cursor-pointer ${
                    isDark
                      ? 'border-slate-700 hover:bg-slate-800 text-slate-300'
                      : 'border-emerald-200 hover:bg-[#EBF5F0] text-slate-600'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#D81B60] text-white text-[9px] font-bold flex items-center justify-center leading-none">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {notificationOpen && (
                  <div className={`fixed inset-x-4 top-[68px] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full mt-2 sm:w-80 rounded-2xl shadow-xl border p-3 z-50 text-xs ${
                    isDark ? 'bg-[#0F1C36] border-slate-700 text-slate-100' : 'bg-white border-emerald-200'
                  }`}>
                    <div className={`flex items-center justify-between gap-2 pb-2 border-b ${
                      isDark ? 'border-slate-700' : 'border-slate-100'
                    }`}>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className={`font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {t('admin', 'sysNotifications', 'System Notifications')}
                        </span>
                        {unreadCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#D81B60]/10 text-[#D81B60] text-[9px] font-bold">
                            {unreadCount}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {t('admin', 'recentActivity', 'Recent activity')}
                      </span>
                    </div>

                    {recentNotifications.length > 0 && (
                      <div className="flex items-center justify-between gap-2 pt-2">
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          disabled={unreadCount === 0}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#059669] dark:text-emerald-400 disabled:opacity-40 hover:underline cursor-pointer disabled:cursor-default"
                        >
                          <CheckCheck className="w-3 h-3" />
                          <span>{t('admin', 'markAllRead', 'Mark all read')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleClearNotifications}
                          disabled={clearingNotifications}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-rose-600 dark:text-rose-400 disabled:opacity-40 hover:underline cursor-pointer disabled:cursor-default"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>{clearingNotifications ? 'Clearing...' : t('admin', 'clearAll', 'Clear all')}</span>
                        </button>
                      </div>
                    )}

                    <div className="py-2 space-y-2 max-h-64 overflow-y-auto">
                      {recentNotifications.length === 0 ? (
                        <div className={`py-6 text-center text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {t('admin', 'noNotifications', 'No notifications yet.')}
                        </div>
                      ) : (
                        recentNotifications.map((act) => {
                          const isUnread = Boolean(act?.id && !readIdSet.has(act.id));
                          return (
                            <button
                              key={act.id}
                              type="button"
                              onClick={() => handleNotificationClick(act)}
                              className={`w-full text-left p-2 rounded-xl transition-colors cursor-pointer border ${
                                isUnread
                                  ? isDark
                                    ? 'bg-emerald-950/40 border-emerald-700/40 text-slate-100 hover:bg-emerald-950/60'
                                    : 'bg-[#EBF5F0] border-emerald-200 text-slate-800 hover:bg-[#e1f1e9]'
                                  : isDark
                                    ? 'bg-slate-800/60 border-transparent text-slate-300 hover:bg-slate-800'
                                    : 'bg-[#F8FAF9] border-transparent text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className={`font-bold truncate ${isDark ? 'text-emerald-300' : 'text-[#059669]'}`}>
                                  {act.action}
                                </span>
                                {isUnread && <span className="w-1.5 h-1.5 rounded-full bg-[#D81B60] shrink-0" />}
                              </div>
                              <div className={`text-[11px] truncate ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{act.target}</div>
                              <div className="text-[9px] text-slate-400 mt-0.5">{formatAdminTime(act.timestamp, settings.general.timezone)}</div>
                            </button>
                          );
                        })
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotificationOpen(false)}
                      className="w-full text-center py-1 text-[11px] font-bold text-[#059669] dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {t('admin', 'closeNotifications', 'Close Notifications')}
                    </button>
                  </div>
                )}
              </div>

              {/* Top-Right Admin Profile & Logout Menu */}
              <div className={`relative sm:pl-2 sm:border-l ${
                isDark ? 'border-slate-700' : 'border-slate-200'
              }`}>
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  aria-label={displayName}
                  className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full bg-[#059669] border border-emerald-400/40 text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                    {displayAvatar}
                  </div>
                  <div className="hidden lg:block text-left text-xs leading-none whitespace-nowrap">
                    <div className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{displayName}</div>
                    <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">● {t('admin', 'adminRole', 'Admin')}</div>
                  </div>
                  <ChevronDown className={`hidden sm:block w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileDropdownOpen && (
                  <div className={`absolute right-0 top-full mt-2 w-56 rounded-xl shadow-xl border p-1.5 z-50 text-xs ${
                    isDark ? 'bg-[#0F1C36] border-slate-700 text-slate-100' : 'bg-white border-emerald-200 text-slate-800'
                  }`}>
                    <div className={`px-3 py-2 border-b ${isDark ? 'border-slate-700/80' : 'border-slate-100'}`}>
                      <div className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{displayName}</div>
                      <div className="text-[11px] text-slate-400 truncate">{displayEmail}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        handleNavClick('settings');
                      }}
                      className={`w-full flex items-center gap-2 px-3 py-2 mt-1 rounded-lg text-left cursor-pointer ${
                        isDark ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-700 hover:bg-[#EBF5F0]'
                      }`}
                    >
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t('admin', 'adminProfileSettings', 'Admin Profile & Settings')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        onExitToLanding();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-[#059669] dark:text-emerald-400 hover:bg-emerald-500/10 rounded-lg text-left font-bold cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{t('admin', 'backToWebsite', 'Back to Live Website')}</span>
                    </button>
                    <div className={`my-1 border-t ${isDark ? 'border-slate-700/80' : 'border-slate-100'}`}></div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        if (logout) logout();
                        showToast(t('admin', 'adminSessionSignedOut', 'Admin session signed out.'));
                        onExitToLanding();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-rose-500 hover:bg-rose-500/10 rounded-lg text-left font-semibold cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{t('admin', 'signOut', 'Sign Out')}</span>
                    </button>
                  </div>
                )}
              </div>

            </div>
          </header>

          {/* Screen Body */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-[1500px] mx-auto w-full">
            {activeScreen === 'dashboard' && (
              <DashboardScreen navigateTo={handleNavClick} showToast={showToast} />
            )}
            {activeScreen === 'upload' && (
              <UploadDocumentScreen navigateTo={handleNavClick} showToast={showToast} />
            )}
            {activeScreen === 'library' && (
              <DocumentLibraryScreen navigateTo={handleNavClick} showToast={showToast} />
            )}
            {activeScreen === 'ai' && (
              <AIManagementScreen navigateTo={handleNavClick} showToast={showToast} />
            )}
            {activeScreen === 'users' && (
              <UserManagementScreen navigateTo={handleNavClick} showToast={showToast} />
            )}
            {activeScreen === 'categories' && (
              <CategoriesScreen navigateTo={handleNavClick} showToast={showToast} />
            )}
            {activeScreen === 'settings' && (
              <SettingsScreen navigateTo={handleNavClick} showToast={showToast} />
            )}
            {activeScreen === 'emergency-rules' && (
              <EmergencyRuleManagerScreen navigateTo={handleNavClick} showToast={showToast} />
            )}
            {activeScreen === 'language-approvals' && (
              <LanguageApprovalManagerScreen navigateTo={handleNavClick} showToast={showToast} />
            )}
            {activeScreen === 'version-history' && (
              <ContentVersionHistoryScreen navigateTo={handleNavClick} showToast={showToast} />
            )}
          </main>

        </div>

      </div>

    </div>
  );
}
