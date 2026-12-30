import React, { useState, useRef, useEffect } from 'react';
import { Volume2, X, Award, ShieldCheck, HelpCircle, HeartPulse } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { DEMO_VIDEOS } from '../config/demoVideos';
import { FOUNDER_INFO } from '../config/company';
import { apiUrl, categoryImageSrc } from '../config/api';

// Landing sections arranged as in the HealthSakhi web design (v4):
// Explore Your Health (10 tiles) → Health at Every Stage of Life (6 cards)
// → 1 Minute with Founder & HealthSakhi (audio) → About the Founder strip.
// Every tile opens an existing category route through onSelectCategory.

export const Icon = ({ children }) => (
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

export const HEALTH_TILES = [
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

// Built-in tiles, shown until the admin-managed ones (Admin > Categories) are available
const LIFE_STAGES = [
  { key: 'baby', categoryId: 'parenting', img: '/assets/healthsakhi/age-baby-child.png', title: 'Baby & Child' },
  { key: 'teen', categoryId: 'life-stages', img: '/assets/healthsakhi/age-teenage.png', title: 'Teenage Health' },
  { key: 'women', categoryId: 'womens-health', img: '/assets/healthsakhi/age-women.png', title: 'Women’s Health' },
  { key: 'men', categoryId: 'mens-health', img: '/assets/healthsakhi/age-men.png', title: 'Men’s Health' },
  { key: 'after40', categoryId: 'chronic-conditions', img: '/assets/healthsakhi/age-after-40.png', title: 'Health After 40' },
  { key: 'senior', categoryId: 'family-health', img: '/assets/healthsakhi/age-senior.png', title: 'Senior Health' },
];

/** Life-stage tiles as arranged by the admin, in the visitor's language. */
export function useLifeStages() {
  const { t, tx } = useLanguage();
  const [managed, setManaged] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(apiUrl('/api/categories'), { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        // "section" is empty until the backend's tile migration has been applied
        if (data?.categories?.some((c) => c.section)) {
          setManaged(data.categories.filter((c) => c.section === 'life-stage'));
        }
      })
      .catch(() => {}); // the built-in tiles stay on screen
    return () => controller.abort();
  }, []);

  if (!managed) {
    return LIFE_STAGES.map((s) => ({ id: s.categoryId, title: t('landing', `stage_${s.key}`, s.title), img: s.img }));
  }
  return managed.map((c) => {
    const builtIn = LIFE_STAGES.find((s) => s.title === c.title);
    return {
      id: c.id,
      title: builtIn ? t('landing', `stage_${builtIn.key}`, c.title) : tx(c.title),
      img: categoryImageSrc(c.imageUrl),
    };
  });
}

const scrollToId = (id) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const FOUNDER_AUDIO_LANGUAGES = [
  { code: 'EN', language: 'English', nativeName: 'English', audioSrc: '/assets/audio_samples/founder-en.mp3' },
  { code: 'HI', language: 'Hindi', nativeName: 'हिंदी', audioSrc: '/assets/audio_samples/founder-hi.mp3' },
  { code: 'MR', language: 'Marathi', nativeName: 'मराठी', audioSrc: '/assets/audio_samples/founder-mr.mp3' },
  { code: 'GU', language: 'Gujarati', nativeName: 'ગુજરાતી', audioSrc: '/assets/audio_samples/founder-gu.mp3' },
  { code: 'BN', language: 'Bengali', nativeName: 'বাংলা', audioSrc: '/assets/audio_samples/founder-bn.mp3' },
  { code: 'AR', language: 'Arabic', nativeName: 'العربية', audioSrc: '/assets/audio_samples/founder-ar.mp3' },
  { code: 'ML', language: 'Malayalam', nativeName: 'മലയാളം', audioSrc: '/assets/audio_samples/founder-ml.mp3' },
  { code: 'UR', language: 'Urdu', nativeName: 'اردو', audioSrc: '/assets/audio_samples/founder-ur.mp3' },
];

export function FounderMessageCard() {
  const { isDark } = useTheme();
  const { t, tx, currentLang } = useLanguage();
  const [selectedAudioLang, setSelectedAudioLang] = useState(currentLang || 'EN');
  const audioRef = useRef(null);

  // The founder audio follows the site language when supported; buttons below pick any of the 8 languages.
  useEffect(() => {
    if (FOUNDER_AUDIO_LANGUAGES.some((l) => l.code === currentLang)) {
      setSelectedAudioLang(currentLang);
    }
  }, [currentLang]);

  const activeAudio =
    FOUNDER_AUDIO_LANGUAGES.find((l) => l.code === selectedAudioLang) || FOUNDER_AUDIO_LANGUAGES[0];
  const activeDesc = DEMO_VIDEOS[activeAudio.code]?.description;
  const deep = isDark ? '#ffffff' : 'var(--theme-primary-hover, #247147)';
  const line = isDark ? '#1e293b' : 'var(--theme-border, #b5d6ce)';

  const handleAudioLangChange = (code) => {
    setSelectedAudioLang(code);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  return (
    <section
      id="founder-audio"
      style={{ borderColor: line, backgroundColor: isDark ? '#0F1C36' : '#ffffff' }}
      className="scroll-mt-20 w-full max-w-[360px] mx-auto border rounded-2xl p-3 shadow-xs space-y-2.5"
    >
      <div className="flex items-center gap-3">
        <img
          src="/assets/healthsakhi/dr-pratap-founder.jpg"
          alt={tx("Dr. Pratap Madhukar")}
          loading="lazy"
          className="w-16 h-16 object-cover rounded-xl border border-emerald-100 dark:border-slate-800 shrink-0"
        />
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--theme-primary, #2E8B57)' }}>
            <Volume2 className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{tx("Founder Audio Message")}</span>
          </div>
          <h2 style={{ color: deep }} className="text-base font-bold leading-tight mt-0.5">
            {t('landing', 'founderMessageTitle', 'Founder Message')}
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug line-clamp-2 mt-0.5">
            {tx(activeDesc) || tx("Listen to Dr. Pratap Madhukar's welcome message.")}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1">
        {FOUNDER_AUDIO_LANGUAGES.map((item) => {
          const isSelected = selectedAudioLang === item.code;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => handleAudioLangChange(item.code)}
              style={
                isSelected
                  ? { backgroundColor: 'var(--theme-primary, #2E8B57)', borderColor: 'var(--theme-primary, #2E8B57)' }
                  : { borderColor: line }
              }
              className={`px-2 py-0.5 rounded-full border text-[10.5px] font-bold transition-colors cursor-pointer ${
                isSelected
                  ? 'text-white shadow-xs'
                  : 'bg-white dark:bg-[#0B132B] text-slate-700 dark:text-slate-200 hover:opacity-85'
              }`}
            >
              {item.nativeName} ({item.code})
            </button>
          );
        })}
      </div>

      {activeAudio.audioSrc ? (
        <audio
          ref={audioRef}
          key={activeAudio.audioSrc}
          controls
          preload="metadata"
          src={activeAudio.audioSrc}
          aria-label={`Dr. Pratap Madhukar audio in ${activeAudio.language}`}
          className="w-full h-8"
        />
      ) : (
        <div
          style={{ borderColor: line }}
          className="w-full px-3 py-2 rounded-xl border border-dashed text-[11px] font-medium text-slate-500 dark:text-slate-400 text-center"
        >
          {tx("Audio pending for")} {activeAudio.language} ({activeAudio.code})
        </div>
      )}
    </section>
  );
}

const HOW_TO_USE_AUDIO_LANGUAGES = [
  {
    code: 'EN',
    language: 'English',
    nativeName: 'English',
    description: 'Step-by-step audio guide on how to use HealthSakhi in English.',
    audioSrc: '/assets/audio_samples/how-to-use-en.mp3',
  },
  {
    code: 'HI',
    language: 'Hindi',
    nativeName: 'हिंदी',
    description: 'हेल्थसखी का उपयोग कैसे करें — हिंदी में पूरी ऑडियो जानकारी सुनें।',
    audioSrc: '/assets/audio_samples/how-to-use-hi.mp3',
  },
  {
    code: 'MR',
    language: 'Marathi',
    nativeName: 'मराठी',
    description: 'हेल्थसखी कसे वापरावे — मराठीत संपूर्ण ऑडिओ मार्गदर्शन ऐका.',
    audioSrc: null,
  },
  {
    code: 'GU',
    language: 'Gujarati',
    nativeName: 'ગુજરાતી',
    description: 'હેલ્થસખીનો ઉપયોગ કેવી રીતે કરવો — ગુજરાતીમાં સંપૂર્ણ ઓડિયો માર્ગદર્શન સાંભળો.',
    audioSrc: null,
  },
  {
    code: 'BN',
    language: 'Bengali',
    nativeName: 'বাংলা',
    description: 'হেলথসখী কীভাবে ব্যবহার করবেন — বাংলায় সম্পূর্ণ অডিও গাইড শুনুন।',
    audioSrc: null,
  },
  {
    code: 'AR',
    language: 'Arabic',
    nativeName: 'العربية',
    description: 'دليل صوتي خطوة بخطوة حول كيفية استخدام HealthSakhi باللغة العربية.',
    audioSrc: null,
  },
  {
    code: 'ML',
    language: 'Malayalam',
    nativeName: 'മലയാളം',
    description: 'ഹെൽത്ത്സഖി എങ്ങനെ ഉപയോഗിക്കാം — മലയാളത്തിൽ പൂർണ്ണമായ ഓഡിയോ ഗൈഡ് കേൾക്കുക.',
    audioSrc: null,
  },
  {
    code: 'UR',
    language: 'Urdu',
    nativeName: 'اردو',
    description: 'ہیلتھ سکھی استعمال کرنے کا طریقہ — اردو میں مکمل آڈیو رہنمائی سنیں۔',
    audioSrc: null,
  },
];

export function HowToUseAudioCard() {
  const { isDark } = useTheme();
  const { t, tx, currentLang } = useLanguage();
  const [selectedLang, setSelectedLang] = useState(
    HOW_TO_USE_AUDIO_LANGUAGES.some((l) => l.code === currentLang) ? currentLang : 'EN'
  );
  const audioRef = useRef(null);

  useEffect(() => {
    if (HOW_TO_USE_AUDIO_LANGUAGES.some((l) => l.code === currentLang)) {
      setSelectedLang(currentLang);
    }
  }, [currentLang]);

  const activeAudio =
    HOW_TO_USE_AUDIO_LANGUAGES.find((l) => l.code === selectedLang) || HOW_TO_USE_AUDIO_LANGUAGES[0];
  const deep = isDark ? '#ffffff' : 'var(--theme-primary-hover, #247147)';
  const soft = isDark ? '#0B132B' : 'var(--theme-soft-bg, #eaf6f2)';
  const line = isDark ? '#1e293b' : 'var(--theme-border, #b5d6ce)';

  const handleLangChange = (code) => {
    setSelectedLang(code);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  return (
    <section
      id="how-to-use-audio"
      style={{ borderColor: line, backgroundColor: isDark ? '#0F1C36' : '#ffffff' }}
      className="scroll-mt-20 w-full max-w-[360px] mx-auto border rounded-2xl p-3 shadow-xs space-y-2.5"
    >
      <div className="flex items-center gap-3">
        <div
          style={{ backgroundColor: soft, borderColor: line, color: 'var(--theme-primary, #2E8B57)' }}
          className="w-12 h-12 rounded-xl border flex items-center justify-center shrink-0"
        >
          <HelpCircle className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--theme-primary, #2E8B57)' }}>
            <Volume2 className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{t('landing', 'howToUseAudioBadge', 'How to Use Audio Guide')}</span>
          </div>
          <h2 style={{ color: deep }} className="text-base font-bold leading-tight mt-0.5">
            {t('landing', 'howToUseTitle', 'How to Use HealthSakhi')}
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug line-clamp-2 mt-0.5">
            {activeAudio.description}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1">
        {HOW_TO_USE_AUDIO_LANGUAGES.map((item) => {
          const isSelected = selectedLang === item.code;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => handleLangChange(item.code)}
              style={
                isSelected
                  ? { backgroundColor: 'var(--theme-primary, #2E8B57)', borderColor: 'var(--theme-primary, #2E8B57)' }
                  : { borderColor: line }
              }
              className={`px-2 py-0.5 rounded-full border text-[10.5px] font-bold transition-colors cursor-pointer ${
                isSelected
                  ? 'text-white shadow-xs'
                  : 'bg-white dark:bg-[#0B132B] text-slate-700 dark:text-slate-200 hover:opacity-85'
              }`}
            >
              {item.nativeName} ({item.code})
            </button>
          );
        })}
      </div>

      {activeAudio.audioSrc ? (
        <audio
          ref={audioRef}
          key={activeAudio.audioSrc}
          controls
          preload="metadata"
          src={activeAudio.audioSrc}
          aria-label={`How to use HealthSakhi audio in ${activeAudio.language}`}
          className="w-full h-8"
        />
      ) : (
        <div
          style={{ borderColor: line }}
          className="w-full px-3 py-2 rounded-xl border border-dashed text-[11px] font-medium text-slate-500 dark:text-slate-400 text-center"
        >
          {tx('Audio pending for')} {activeAudio.language} ({activeAudio.code})
        </div>
      )}
    </section>
  );
}

export default function HealthSakhiSections({ onSelectCategory }) {
  const { isDark } = useTheme();
  const { t, tx } = useLanguage();
  const lifeStages = useLifeStages();
  const [showFounderModal, setShowFounderModal] = useState(false);
  const [showCertificateModal, setShowCertificateModal] = useState(false);

  useEffect(() => {
    if (!showFounderModal && !showCertificateModal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showCertificateModal) {
          setShowCertificateModal(false);
        } else {
          setShowFounderModal(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showFounderModal, showCertificateModal]);

  const deep = isDark ? '#ffffff' : 'var(--theme-primary-hover, #247147)';
  const line = isDark ? '#1e293b' : 'var(--theme-border, #b5d6ce)';
  const soft = isDark ? '#0F1C36' : 'var(--theme-soft-bg, #eaf6f2)';

  const openCategory = (categoryId, title) => {
    if (typeof onSelectCategory === 'function') {
      onSelectCategory({ id: categoryId, title, name: title });
    }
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
            {lifeStages.map((stage) => (
              <button
                key={stage.id}
                type="button"
                onClick={() => openCategory(stage.id, stage.title)}
                style={{ backgroundColor: soft, borderColor: line }}
                className="min-w-0 flex flex-col items-stretch rounded-xl overflow-hidden border text-center transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
              >
                {stage.img ? (
                  <img
                    src={stage.img}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="block w-full h-auto aspect-[1.5] object-cover object-top"
                  />
                ) : (
                  <span className="grid place-items-center w-full aspect-[1.5]" style={{ color: deep }}>
                    <HeartPulse className="w-8 h-8" aria-hidden="true" />
                  </span>
                )}
                <strong className="flex-1 grid place-items-center px-1 py-2 text-[11px] sm:text-xs font-bold leading-tight text-slate-900 dark:text-white">
                  {stage.title}
                </strong>
              </button>
            ))}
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
              src="/assets/healthsakhi/dr-pratap-founder.jpg"
              alt={tx("Dr. Pratap Madhukar Bordawekar")}
              loading="lazy"
              className="w-[69px] h-[69px] sm:w-[85px] sm:h-[85px] object-cover object-top rounded-xl shrink-0"
            />
            <div className="flex-1 min-w-0">
              <h3 style={{ color: deep }} className="text-[15px] font-bold">
                {t('landing', 'founderTitle', 'About the Founder')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t('landing', 'founderLine', 'Dr. Pratap Madhukar Bordawekar · Family physician, author and wellness educator')}
              </p>
            </div>
          <button
            type="button"
            onClick={() => setShowFounderModal(true)}
            style={{ borderColor: line, color: 'var(--theme-primary, #2E8B57)' }}
            className="shrink-0 w-full sm:w-auto px-3 py-2 rounded-[9px] border bg-white dark:bg-[#0B132B] text-xs font-bold cursor-pointer hover:opacity-90 transition-opacity"
          >
            {t('landing', 'readProfile', 'Read profile')}
          </button>
        </div>
      </section>

      {/* Founder Profile Modal */}
      {showFounderModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tx("Founder Profile")}
          onClick={() => setShowFounderModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ borderColor: line }}
            className={`w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden max-h-[90vh] flex flex-col ${
              isDark ? 'bg-[#0F1C36] text-slate-100' : 'bg-white text-slate-800'
            }`}
          >
            {/* Modal Header */}
            <div
              style={{ borderColor: line, backgroundColor: isDark ? '#0B132B' : soft }}
              className="flex items-center justify-between gap-3 px-5 py-3.5 border-b shrink-0"
            >
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 shrink-0" style={{ color: 'var(--theme-primary, #2E8B57)' }} />
                <span style={{ color: deep }} className="text-sm font-bold">
                  {t('landing', 'founderTitle', 'About the Founder')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowFounderModal(false)}
                aria-label={tx("Close")}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                <img
                  src="/assets/healthsakhi/dr-pratap-founder.jpg"
                  alt={tx(FOUNDER_INFO.name)}
                  className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover object-top border border-emerald-200 dark:border-slate-700 shadow-sm shrink-0"
                />
                <div className="text-center sm:text-left space-y-1.5 min-w-0 flex-1">
                  <h3 style={{ color: deep }} className="text-xl font-extrabold tracking-tight">
                    {tx(FOUNDER_INFO.name)}
                  </h3>
                  {FOUNDER_INFO.alias && (
                    <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
                      {tx('Alias:')} {FOUNDER_INFO.alias}
                    </p>
                  )}
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--theme-primary, #2E8B57)' }}>
                    {tx(FOUNDER_INFO.role)} • {tx(FOUNDER_INFO.experience)}
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
                    {tx(FOUNDER_INFO.credentials)}
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{tx(FOUNDER_INFO.registrationStatus)} • {tx(FOUNDER_INFO.registrationNumber)}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCertificateModal(true)}
                  title={tx('View Harvard Medical School Certificate')}
                  aria-label={tx('View Harvard Medical School Certificate')}
                  className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl border border-emerald-200 dark:border-slate-700 shadow-sm bg-white p-1 shrink-0 overflow-hidden hover:opacity-95 hover:ring-2 hover:ring-emerald-400/50 transition-all cursor-pointer block"
                >
                  <img
                    src="/assets/healthsakhi/harvard-certificate.jpg"
                    alt={tx('Harvard Medical School – Lifestyle and Wellness Coaching Certificate')}
                    className="w-full h-full object-contain rounded-xl"
                  />
                </button>
              </div>

              <blockquote
                style={{ borderColor: 'var(--theme-primary, #2E8B57)', backgroundColor: isDark ? '#0B132B' : soft }}
                className="border-l-4 rounded-r-xl p-4 text-xs sm:text-sm italic leading-relaxed text-slate-700 dark:text-slate-200"
              >
                "{tx(FOUNDER_INFO.quote)}"
              </blockquote>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {FOUNDER_INFO.pillars.map((pillar) => (
                  <div
                    key={pillar.title}
                    style={{ borderColor: line }}
                    className={`p-3 rounded-xl border ${isDark ? 'bg-[#0B132B]' : 'bg-[#F8FAF9]'}`}
                  >
                    <div style={{ color: deep }} className="text-xs font-extrabold">
                      {tx(pillar.title)}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                      {tx(pillar.desc)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div
              style={{ borderColor: line }}
              className={`px-5 py-3 border-t flex justify-end shrink-0 ${isDark ? 'bg-[#0B132B]' : 'bg-slate-50'}`}
            >
              <button
                type="button"
                onClick={() => setShowFounderModal(false)}
                style={{ backgroundColor: 'var(--theme-primary, #2E8B57)' }}
                className="px-4 py-2 rounded-xl text-white text-xs font-bold hover:opacity-95 transition-opacity cursor-pointer"
              >
                {tx("Close")}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Certificate Lightbox Popup */}
      {showCertificateModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tx('Harvard Medical School Certificate')}
          onClick={() => setShowCertificateModal(false)}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-xs animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ borderColor: line }}
            className={`w-full max-w-3xl rounded-2xl border shadow-2xl overflow-hidden max-h-[92vh] flex flex-col ${
              isDark ? 'bg-[#0F1C36] text-slate-100' : 'bg-white text-slate-800'
            }`}
          >
            <div
              style={{ borderColor: line, backgroundColor: isDark ? '#0B132B' : soft }}
              className="flex items-center justify-between gap-3 px-4 py-3 border-b shrink-0"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Award className="w-4 h-4 shrink-0" style={{ color: 'var(--theme-primary, #2E8B57)' }} />
                <span style={{ color: deep }} className="text-sm font-bold truncate">
                  {tx('Harvard Medical School – Lifestyle and Wellness Coaching')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowCertificateModal(false)}
                aria-label={tx('Close')}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 sm:p-5 overflow-auto flex items-center justify-center bg-white">
              <img
                src="/assets/healthsakhi/harvard-certificate.jpg"
                alt={tx('Harvard Medical School – Lifestyle and Wellness Coaching Certificate')}
                className="w-full h-auto max-h-[75vh] object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
