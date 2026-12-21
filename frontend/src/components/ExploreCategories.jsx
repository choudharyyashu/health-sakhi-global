import React, { useState, useEffect } from 'react';
import {
  LayoutGrid,
  ArrowRight,
  ClipboardList,
  Heart,
  Users,
  Sprout,
  Apple,
  Brain,
  Bed,
  Sparkles,
  FlaskConical,
  Pill,
  Search,
  X,
  Stethoscope,
  Smile
} from 'lucide-react';
import { PORTAL_CATEGORIES } from '../data/portalCategories';
import { apiUrl } from '../config/api';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import FloatingHealthChatbot from './dashboard/FloatingHealthChatbot';

export function getClientCategories(t = (_ns, _k, fb) => fb) {
  return [
    {
      id: 'symptoms',
      title: t('categories', 'symptomsTitle', 'My Symptoms'),
      badge: t('categories', 'symptomsBadge', '1,000+ Health Cards'),
      desc: t('categories', 'symptomsDesc', 'Immediate emergency guidance, red-flag detection, and 1,000+ acute clinical symptom checklists.'),
      tags: ['Headache', 'Chest Pain', 'Fever', 'Cough'],
      subItems: [],
      icon: Stethoscope,
      isMain: true
    },
    {
      id: 'personal-health',
      title: t('categories', 'personalHealthTitle', 'My Personal Health'),
      badge: t('categories', 'personalHealthBadge', 'Merged Wellness Suite'),
      desc: t('categories', 'personalHealthDesc', 'Vitals regulation, family care, parenting, nutrition, mind, sleep, and dermatology guidance in one unified hub.'),
      tags: ['Hypertension', 'Diabetes', 'Thyroid', 'Lipids'],
      subItems: [
        { id: 'family', title: t('categories', 'familyTitle', 'My Family') },
        { id: 'parenting', title: t('categories', 'parentingTitle', 'My Parenting') },
        { id: 'food-nutrition', title: t('categories', 'foodTitle', 'My Food') },
        { id: 'mind-emotions', title: t('categories', 'mindTitle', 'My Mind') },
        { id: 'sleep', title: t('categories', 'sleepTitle', 'My Sleep') },
        { id: 'beauty', title: t('categories', 'beautyTitle', 'My Beauty') },
      ],
      icon: Heart
    },
    {
      id: 'private-health',
      title: t('categories', 'privateHealthTitle', 'My Private Health'),
      badge: t('categories', 'privateHealthBadge', 'Confidential Care'),
      desc: t('categories', 'privateHealthDesc', 'Discreet, private guidance for reproductive, sexual, hormonal, and sensitive personal health concerns.'),
      tags: ['Reproductive', 'Hormonal', 'Confidential', 'STI Screening'],
      subItems: [],
      icon: Heart
    },
    {
      id: 'health-schemes-india',
      title: t('categories', 'healthSchemesTitle', 'Health Schemes of India'),
      badge: t('categories', 'healthSchemesBadge', 'Govt & Insurance'),
      desc: t('categories', 'healthSchemesDesc', 'Eligibility, coverage, and hospital benefits for Ayushman Bharat (PM-JAY), CGHS, ESIC, and state health schemes.'),
      tags: ['Ayushman Bharat', 'PM-JAY', 'CGHS', 'ESIC'],
      subItems: [],
      icon: ClipboardList
    },
    {
      id: 'nri-health',
      title: t('categories', 'nriHealthTitle', 'NRI Health'),
      badge: t('categories', 'nriHealthBadge', 'Global & India Care'),
      desc: t('categories', 'nriHealthDesc', 'Cross-border medical coordination, elderly parent care in India, travel vaccines, and insurance guidance for NRIs.'),
      tags: ['Parent Care India', 'Travel Vaccines', 'Telehealth', 'Insurance'],
      subItems: [],
      icon: Users
    },
    {
      id: 'family-health',
      title: t('categories', 'familyHealthTitle', 'My Family Health'),
      badge: t('categories', 'familyHealthBadge', '95+ Family Topics'),
      desc: t('categories', 'familyHealthDesc', 'Multigenerational family health, senior citizen care, chronic monitoring, and household infection prevention.'),
      tags: ['Elderly Care', 'Seasonal Flu', 'Joint Care', 'Immunity'],
      subItems: [],
      icon: Users
    },
    {
      id: 'my-research',
      title: t('categories', 'myResearchTitle', 'My Research'),
      badge: t('categories', 'myResearchBadge', 'Evidence & Trials'),
      desc: t('categories', 'myResearchDesc', 'Clinical studies, medical guidelines, diagnostic evidence summaries, and peer-reviewed health research.'),
      tags: ['Clinical Trials', 'WHO Guidelines', 'Evidence', 'Protocols'],
      subItems: [],
      icon: FlaskConical
    },
    {
      id: 'medicine-tests',
      title: t('categories', 'labTestsTitle', 'My Lab Tests'),
      badge: t('categories', 'labTestsBadge', '150+ Lab Explanations'),
      desc: t('categories', 'labTestsDesc', 'Decoding CBC, lipid profile, liver function, and diagnostic biomarker ranges.'),
      tags: ['CBC Panel', 'Lipid Profile', 'HbA1c', 'LFT / KFT'],
      subItems: [],
      icon: FlaskConical
    },
    {
      id: 'medicines',
      title: t('categories', 'medicinesTitle', 'My Medicines'),
      badge: t('categories', 'medicinesBadge', '200+ Drug Overviews'),
      desc: t('categories', 'medicinesDesc', 'Medication usage rules, potential interactions, common side effects, and safety.'),
      tags: ['Paracetamol', 'Antibiotics', 'Antacids', 'Safety'],
      subItems: [],
      icon: Pill
    }
  ];
}

export function localizeCategories(rawList, t) {
  const localized = getClientCategories(t);
  const english = getClientCategories((_ns, _k, fb) => fb);
  const locById = Object.fromEntries(localized.map((c) => [c.id, c]));
  const engById = Object.fromEntries(english.map((c) => [c.id, c]));

  return (rawList || localized).map((cat) => {
    const loc = locById[cat.id];
    const eng = engById[cat.id];
    if (!loc || !eng) return cat;

    const localizedSubItems = Array.isArray(cat.subItems) && cat.subItems.length > 0
      ? cat.subItems.map((sub) => {
          const locSub = loc.subItems?.find((s) => s.id === sub.id);
          const engSub = eng.subItems?.find((s) => s.id === sub.id);
          if (locSub && engSub && (!sub.title || sub.title === engSub.title)) {
            return { ...sub, title: locSub.title };
          }
          return sub;
        })
      : (loc.subItems || []);

    return {
      ...cat,
      title: !cat.title || cat.title === eng.title ? loc.title : cat.title,
      badge: !cat.badge || cat.badge === eng.badge ? loc.badge : cat.badge,
      desc: !cat.desc || cat.desc === eng.desc ? loc.desc : cat.desc,
      subItems: localizedSubItems,
      icon: cat.icon || loc.icon
    };
  });
}

export default function ExploreCategories({ onActiveCategoryChange, onSelectCategory }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [showAllModal, setShowAllModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategoryId, setActiveCategoryId] = useState('symptoms');
  const [activeSubItem, setActiveSubItem] = useState(null);
  const [remoteCategories, setRemoteCategories] = useState(null);

  useEffect(() => {
    let active = true;
    fetch(apiUrl('/api/categories'))
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.success && Array.isArray(data.categories)) {
          setRemoteCategories(data.categories);
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && showAllModal) {
        setShowAllModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showAllModal]);

  const clientCategories = localizeCategories(remoteCategories || getClientCategories(t), t);

  const buildMatchedCategory = (cat) => {
    const label = cat.title || cat.name || 'Health Guidance';
    const matchedPortal = PORTAL_CATEGORIES.find(
      c => c.id === cat.id || c.name.toLowerCase().includes(label.toLowerCase().replace('my ', ''))
    );
    return {
      ...(matchedPortal || {}),
      ...cat,
      id: cat.id,
      name: label,
      title: label,
      description: cat.desc || cat.description || matchedPortal?.description || `Clinical insights and symptom guidance for ${label}.`,
      dotColor: matchedPortal?.dotColor || 'bg-emerald-500'
    };
  };

  const activeCategorySource = activeCategoryId
    ? clientCategories.find((c) => c.id === activeCategoryId) ||
      PORTAL_CATEGORIES.find((c) => c.id === activeCategoryId)
    : null;
  const effectiveSource = activeSubItem
    ? { ...(activeCategorySource || {}), id: activeSubItem.id, title: activeSubItem.title, subItems: activeCategorySource?.subItems || [] }
    : activeCategorySource;
  const activeCategory = effectiveSource ? buildMatchedCategory(effectiveSource) : null;

  const selectActiveCategory = (id) => {
    setActiveCategoryId(id);
    setActiveSubItem(null);
    if (onActiveCategoryChange) {
      const src = id
        ? clientCategories.find((c) => c.id === id) || PORTAL_CATEGORIES.find((c) => c.id === id)
        : null;
      onActiveCategoryChange(src ? buildMatchedCategory(src) : null);
    }
  };

  const handleCardClick = (cat) => {
    selectActiveCategory(cat.id);
  };

  const filteredAllCategories = clientCategories.filter((cat) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    const label = (cat.title || cat.name || '').toLowerCase();
    const desc = (cat.desc || cat.description || '').toLowerCase();
    return label.includes(q) || desc.includes(q);
  });

  return (
    <section id="categories" className="pt-4 pb-8 sm:pt-5 sm:pb-10 max-w-[1520px] mx-auto px-3 sm:px-5 lg:px-6 xl:px-8 scroll-mt-0 min-h-screen">

      {/* Section Header matching Client Reference Image */}
      <div className="flex items-center justify-between mb-3.5 sm:mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-pink-50 text-[#D81B60] flex items-center justify-center shrink-0">
            <LayoutGrid className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.4]" />
          </div>
          <h2 className="text-base sm:text-lg lg:text-xl font-black text-slate-900 tracking-tight">
            {t('categories', 'title', 'Explore by Category')}
          </h2>
        </div>

        {/* View All Categories Link on Right in magenta */}
        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setShowAllModal(true);
          }}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black text-[#D81B60] hover:text-[#BE185D] hover:underline transition-colors cursor-pointer"
        >
          <span>{t('categories', 'viewAll', 'View All Categories')}</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>

      {/* 10 Clinical Category Pills acting as an inline Micro-App Navbar */}
      <div
        role="tablist"
        aria-label={t('categories', 'title', 'Explore by Category')}
        className="flex flex-wrap lg:flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar py-1"
      >
        {clientCategories.slice(0, 5).map((cat) => {
          const isActive = activeCategory?.id === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleCardClick(cat)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] cursor-pointer select-none whitespace-nowrap ${
                cat.isMain
                  ? 'bg-gradient-to-r from-[#D81B60] to-[#BE185D] hover:from-[#BE185D] hover:to-[#9D174D] text-white font-extrabold ring-2 ring-pink-300/90 shadow-[0_4px_14px_rgba(216,27,96,0.32)]'
                  : isActive
                  ? 'bg-[#059669] text-white font-bold shadow-sm border border-[#059669] ring-2 ring-emerald-200'
                  : 'bg-white text-slate-700 font-bold hover:bg-[#059669] hover:text-white border border-slate-200/90 hover:border-[#059669] shadow-2xs'
              }`}
            >
              {cat.isMain && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse shrink-0" />}
              <span>{cat.title}</span>
            </button>
          );
        })}
      </div>

      {/* Merged Sub-Cards Strip (e.g. My Family, Parenting, Food, Mind, Sleep, Beauty inside My Personal Health) */}
      {activeCategorySource?.subItems?.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 animate-fadeIn">
          {activeCategorySource.subItems.map((sub) => {
            const isSubActive = activeSubItem?.id === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => setActiveSubItem(isSubActive ? null : sub)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  isSubActive
                    ? 'bg-[#059669] text-white shadow-xs'
                    : 'bg-[#EBF5F0] text-[#059669] hover:bg-[#059669] hover:text-white border border-emerald-200/80'
                }`}
              >
                {sub.title}
              </button>
            );
          })}
        </div>
      )}

      {/* Inline Chatboard: opens right below the buttons without navigating away */}
      {activeCategory && (
        <div id="inline-category-chatboard" className="mt-4 max-w-2xl mx-auto animate-fadeIn">
          <FloatingHealthChatbot
            key={`inline-chat-${activeCategory.id}`}
            inline={true}
            compact={true}
            user={user}
            activeCategory={activeCategory}
            onClose={() => selectActiveCategory(null)}
          />
        </div>
      )}

      {/* View All Categories Modal */}
      {showAllModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setShowAllModal(false)}
        >
          <div
            className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-emerald-100 p-6 sm:p-8 space-y-4 max-h-[88vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EBF5F0] text-[#059669] flex items-center justify-center">
                  <LayoutGrid className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {t('categories', 'allSpecialtiesTitle', 'All Clinical Specialties & Topics')}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {t('categories', 'browseCountPrefix', 'Browse')} {clientCategories.length} {t('categories', 'browseCountSuffix', 'active clinical categories')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowAllModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Input inside modal */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('categories', 'searchPlaceholder', 'Search specialty (e.g. Heart, Pediatrics, Diabetes, Neurology)...')}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#059669] focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            {/* Scrollable list of 23 categories */}
            <div className="overflow-y-auto space-y-2 pr-1 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {filteredAllCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setShowAllModal(false);
                      if (onSelectCategory) {
                        onSelectCategory(buildMatchedCategory(cat));
                      } else {
                        selectActiveCategory(cat.id);
                      }
                    }}
                    className="p-3 rounded-xl border border-slate-200 hover:border-[#059669] hover:bg-[#F2F8F5] text-left transition-all cursor-pointer group flex items-start gap-2.5"
                  >
                    <span className={`w-3 h-3 rounded-full ${cat.dotColor || 'bg-[#059669]'} shrink-0 mt-0.5`} />
                    <div className="min-w-0 flex-1">
                      <span className="font-bold text-xs sm:text-sm text-slate-800 group-hover:text-[#059669] block truncate">
                        {cat.title || cat.name}
                      </span>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5 leading-snug">
                        {cat.desc || cat.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>{t('categories', 'showingLabel', 'Showing')} {filteredAllCategories.length} {t('categories', 'categoriesWord', 'categories')}</span>
              <button
                type="button"
                onClick={() => setShowAllModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                {t('categories', 'closeBtn', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}
