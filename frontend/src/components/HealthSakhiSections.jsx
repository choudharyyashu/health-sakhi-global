import React, { useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { getVideoData } from '../config/demoVideos';

// Landing sections arranged as in the HealthSakhi web design (v4):
// Explore Your Health (10 tiles) → Health at Every Stage of Life (6 cards)
// → 1 Minute with Founder video → About the Founder strip.
// Every tile opens an existing category route through onSelectCategory.

const Icon = ({ children }) => (
  <svg
    className="w-[30px] h-[30px] shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const HEALTH_TILES = [
  { key: 'symptoms', categoryId: 'symptoms', bg: '#d8f6ef', title: 'Symptoms Explained', sub: 'Causes and warning signs',
    icon: <path d="M3 12h4l3-7 4 14 3-7h4" /> },
  { key: 'personal', categoryId: 'personal-health', bg: '#d8f1fd', title: 'My Personal Health', sub: 'Everyday health and prevention',
    icon: <><circle cx="12" cy="7" r="3" /><path d="M5 21v-3a7 7 0 0 1 14 0v3" /></> },
  { key: 'family', categoryId: 'family-health', bg: '#fce7f2', title: 'My Family Health', sub: 'Care for every family member',
    icon: <><circle cx="8" cy="7" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M2 21v-3a6 6 0 0 1 12 0v3m1-7a5 5 0 0 1 7 5v2" /></> },
  { key: 'private', categoryId: 'private-health', bg: '#ffe4e5', title: 'My Private Health', sub: 'Sensitive health questions',
    icon: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v2" /></> },
  { key: 'nri', categoryId: 'nri-health', bg: '#ddf3fc', title: 'NRI Health', sub: 'Health across countries',
    icon: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18" /></> },
  { key: 'medicines', categoryId: 'medicines', bg: '#fff0e7', title: 'My Medicines', sub: 'Uses and precautions',
    icon: <path d="M5 19a5 5 0 0 1 0-7l7-7a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7 0zm3-10 7 7" /> },
  { key: 'labs', categoryId: 'medicine-tests', bg: '#e9e2fb', title: 'My Lab Tests', sub: 'Learn about tests',
    icon: <path d="M9 3h6m-5 0v7l-5 9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2l-5-9V3M7 15h10" /> },
  { key: 'toolkit', categoryId: 'family', bg: '#e2f4df', title: 'My Family Health Tool Kit', sub: 'Practical family health tools',
    icon: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-4 4v5m-2.5-2.5h5" /></> },
  { key: 'schemes', categoryId: 'health-schemes-india', bg: '#fff6d9', title: 'Health Schemes', sub: 'Schemes and benefits',
    icon: <><path d="M4 10h16M6 10v8m4-8v8m4-8v8m4-8v8M3 21h18M12 3 3 8h18z" /></> },
  { key: 'emergency', categoryId: 'symptoms', bg: '#ffe0df', title: 'Family Emergency', sub: 'Urgent help and preparedness', emergency: true,
    icon: <><path d="M12 3 2 20h20z" /><path d="M12 10v4m0 3h.01" /></> },
];

const LIFE_STAGES = [
  { key: 'baby', categoryId: 'parenting', img: '/assets/healthsakhi/age-baby-child.png', title: 'Baby & Child' },
  { key: 'teen', categoryId: 'life-stages', img: '/assets/healthsakhi/age-teenage.png', title: 'Teenage Health' },
  { key: 'women', categoryId: 'womens-health', img: '/assets/healthsakhi/age-women.png', title: 'Women’s Health' },
  { key: 'men', categoryId: 'mens-health', img: '/assets/healthsakhi/age-men.png', title: 'Men’s Health' },
  { key: 'after40', categoryId: 'chronic-conditions', img: '/assets/healthsakhi/age-after-40.png', title: 'Health After 40' },
  { key: 'senior', categoryId: 'family-health', img: '/assets/healthsakhi/age-senior.png', title: 'Senior Health' },
];

const scrollToId = (id) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

export default function HealthSakhiSections({ onSelectCategory }) {
  const { isDark } = useTheme();
  const { t, currentLang } = useLanguage();
  const videoRef = useRef(null);
  const video = getVideoData(currentLang);

  const deep = isDark ? '#ffffff' : 'var(--theme-primary-hover, #247147)';
  const line = isDark ? '#1e293b' : 'var(--theme-border, #b5d6ce)';
  const soft = isDark ? '#0F1C36' : 'var(--theme-soft-bg, #eaf6f2)';

  const openCategory = (categoryId, title) => {
    if (typeof onSelectCategory === 'function') {
      onSelectCategory({ id: categoryId, title, name: title });
    }
  };

  const playVideo = () => {
    const v = videoRef.current;
    if (!v) return;
    v.scrollIntoView({ behavior: 'smooth', block: 'center' });
    v.play().catch(() => {});
  };

  return (
    <div className={isDark ? 'bg-[#080D1A]' : 'bg-white'}>
      <div className="max-w-7xl mx-auto px-3 sm:px-5 pt-5 pb-6">
        {/* Explore Your Health */}
        <section id="library" aria-labelledby="library-title">
          <h2 id="library-title" style={{ color: deep }} className="text-xl sm:text-[26px] font-bold tracking-[-0.5px] mb-3">
            {t('landing', 'exploreTitle', 'Explore Your Health')}
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-2.5">
            {HEALTH_TILES.map((tile) => (
              <button
                key={tile.key}
                type="button"
                onClick={() => openCategory(tile.categoryId, t('landing', `tile_${tile.key}`, tile.title))}
                style={{ backgroundColor: isDark ? '#0F1C36' : tile.bg }}
                className="flex items-center gap-2 min-w-0 text-left px-2 sm:px-2.5 py-2.5 sm:py-3 rounded-[13px] border border-black/[0.02] dark:border-slate-800 min-h-[76px] sm:min-h-[86px] transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
              >
                <span
                  className={tile.emergency ? 'text-[#a52a2a]' : ''}
                  style={tile.emergency ? undefined : { color: deep }}
                >
                  <Icon>{tile.icon}</Icon>
                </span>
                <span className="min-w-0">
                  <strong
                    className={`block text-xs sm:text-[13px] font-bold leading-tight ${
                      tile.emergency ? 'text-[#912c2c]' : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {t('landing', `tile_${tile.key}`, tile.title)}
                  </strong>
                  <small className="block text-[10px] leading-snug mt-1 text-[#414454] dark:text-slate-400">
                    {t('landing', `tile_${tile.key}_sub`, tile.sub)}
                  </small>
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Your Health at Every Stage of Life */}
        <section className="mt-6" aria-labelledby="stages-title">
          <h2 id="stages-title" style={{ color: deep }} className="text-xl sm:text-[26px] font-bold tracking-[-0.5px] mb-3">
            {t('landing', 'stagesTitle', 'Your Health at Every Stage of Life')}
          </h2>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-1.5 sm:gap-2">
            {LIFE_STAGES.map((stage) => (
              <button
                key={stage.key}
                type="button"
                onClick={() => openCategory(stage.categoryId, t('landing', `stage_${stage.key}`, stage.title))}
                style={{ backgroundColor: soft, borderColor: line }}
                className="min-w-0 flex flex-col items-stretch rounded-xl overflow-hidden border text-center transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
              >
                <img
                  src={stage.img}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="block w-full h-auto aspect-[1.5] object-cover object-top"
                />
                <strong className="flex-1 grid place-items-center px-1 py-2 text-[11px] sm:text-xs font-bold leading-tight text-slate-900 dark:text-white">
                  {t('landing', `stage_${stage.key}`, stage.title)}
                </strong>
              </button>
            ))}
          </div>
        </section>

        {/* 1 Minute with Founder & HealthSakhi */}
        <section
          style={{ borderColor: line, backgroundColor: isDark ? '#0F1C36' : '#ffffff' }}
          className="mt-6 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-3 md:gap-5 items-center border rounded-2xl p-3"
        >
          <video
            ref={videoRef}
            controls
            preload="metadata"
            playsInline
            poster="/assets/founder-video.jpg"
            src={video.videoSrc}
            aria-label={t('landing', 'videoAria', 'Dr Pratap health video')}
            className="w-full aspect-video bg-[#222] rounded-[10px] block"
          />
          <div>
            <h2 style={{ color: deep }} className="text-lg sm:text-[22px] font-bold tracking-[-0.5px] mb-3">
              {t('landing', 'videoTitle', '1 Minute with Founder & HealthSakhi')}
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={playVideo}
                style={{ backgroundColor: 'var(--theme-primary, #2E8B57)' }}
                className="px-4 py-2.5 rounded-xl text-white text-[13px] font-bold shadow-sm hover:opacity-95 cursor-pointer"
              >
                ▶ {t('landing', 'watchVideo', 'Watch video')}
              </button>
              <button
                type="button"
                onClick={() => scrollToId('resources')}
                style={{ borderColor: line, color: 'var(--theme-primary, #2E8B57)' }}
                className="px-3 py-2 rounded-[9px] border bg-white dark:bg-[#0B132B] text-xs font-bold cursor-pointer"
              >
                {t('landing', 'videoTopics', 'Video topics')}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* About the Founder */}
      <section
        id="founder"
        style={{ borderColor: line }}
        className="border-t"
      >
        <div className="max-w-7xl mx-auto flex flex-wrap sm:flex-nowrap items-center gap-3 px-3 sm:px-5 py-4">
          <img
            src="/assets/healthsakhi/founder-portrait.webp"
            alt="Dr. Pratap Madhukar"
            loading="lazy"
            className="w-[69px] h-[69px] sm:w-[85px] sm:h-[85px] object-cover object-[center_34%] rounded-xl shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h3 style={{ color: deep }} className="text-[15px] font-bold">
              {t('landing', 'founderTitle', 'About the Founder')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('landing', 'founderLine', 'Dr. Pratap Madhukar · Family physician, author and wellness educator')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => scrollToId('about')}
            style={{ borderColor: line, color: 'var(--theme-primary, #2E8B57)' }}
            className="shrink-0 w-full sm:w-auto px-3 py-2 rounded-[9px] border bg-white dark:bg-[#0B132B] text-xs font-bold cursor-pointer"
          >
            {t('landing', 'readProfile', 'Read profile')}
          </button>
        </div>
      </section>
    </div>
  );
}
