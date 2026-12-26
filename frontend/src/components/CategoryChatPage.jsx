import React, { useState, useMemo, useEffect } from 'react';
import { ArrowLeft, Sparkles, Stethoscope } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import FloatingHealthChatbot from './dashboard/FloatingHealthChatbot';
import CategoryMicroApp from './microapps/CategoryMicroApp';
import HealthQuestionCards from './HealthQuestionCards';
import { getClientCategories } from './ExploreCategories';
import { PORTAL_CATEGORIES } from '../data/portalCategories';
import { useLanguage } from '../context/LanguageContext';
import { toEnglish } from '../i18n/textLookup';
import { useAuth } from '../context/AuthContext';
import { apiUrl, categoryImageSrc } from '../config/api';

// Pages known to have question cards, so they can show a loading message meanwhile
const QUESTION_CARD_CATEGORIES = new Set([
  'parenting',
  'life-stages',
  'womens-health',
  'mens-health',
  'family-health',
  'senior-health',
]);

export default function CategoryChatPage({
  categoryId,
  initialCategory = null,
  initialQuery = '',
  onNavigate,
  onOpenDisclaimer,
  onOpenAgeGate
}) {
  const { t, tx, tf } = useLanguage();
  const { user } = useAuth();
  const [externalPrompt, setExternalPrompt] = useState(() =>
    String(initialQuery || '').trim() ? { text: String(initialQuery).trim(), nonce: Date.now() } : null
  );
  const [apiCategories, setApiCategories] = useState([]);

  useEffect(() => {
    let cancelled = false;
    fetch(apiUrl('/api/categories'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.success && Array.isArray(data.categories)) {
          setApiCategories(data.categories);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const clientCategories = useMemo(() => getClientCategories(t), [t]);

  const resolvedCategory = useMemo(() => {
    const cleanId = (categoryId || '').replace(/^\/+|\/+$/g, '').toLowerCase();
    const clientMatch = clientCategories.find(
      (c) => c.id.toLowerCase() === cleanId
    );
    const portalMatch = PORTAL_CATEGORIES.find(
      (c) => c.id.toLowerCase() === cleanId
    );
    const apiMatch = apiCategories.find(
      (c) => String(c.id || c.slug || '').toLowerCase() === cleanId
    );

    // Landing page tiles use exactly what the admin entered
    if (apiMatch?.section === 'life-stage') {
      return {
        ...(portalMatch || {}),
        ...apiMatch,
        name: apiMatch.title,
        description: apiMatch.desc,
        examplePrompt: undefined,
        image: categoryImageSrc(apiMatch.imageUrl),
        bgColor: 'bg-[#F2F8F5]',
        icon: Stethoscope
      };
    }

    if (clientMatch) {
      return {
        ...(portalMatch || {}),
        ...clientMatch,
        name: clientMatch.title,
        title: clientMatch.title,
        description: clientMatch.desc || portalMatch?.description || ''
      };
    }

    if (portalMatch) {
      return {
        ...portalMatch,
        title: portalMatch.name,
        desc: portalMatch.description,
        badge: 'Clinical Topic',
        tags: portalMatch.examplePrompt ? [portalMatch.examplePrompt] : [],
        bgColor: 'bg-[#F2F8F5]',
        borderColor: portalMatch.borderColor || 'border-emerald-200',
        textColor: portalMatch.textColor || 'text-[#059669]',
        iconColor: portalMatch.textColor || 'text-[#059669]',
        icon: Stethoscope
      };
    }

    // Sub-categories (e.g. 'family', 'sleep' under My Personal Health) keep
    // their own page after a refresh, instead of falling back to My Symptoms.
    const subParent = clientCategories.find((c) =>
      Array.isArray(c.subItems) && c.subItems.some((s) => String(s.id).toLowerCase() === cleanId)
    );
    if (!apiMatch && subParent) {
      const sub = subParent.subItems.find((s) => String(s.id).toLowerCase() === cleanId);
      const title = toEnglish(initialCategory?.title) || sub.title;
      return {
        ...subParent,
        id: sub.id,
        title,
        name: title,
        desc: subParent.desc,
        description: subParent.desc,
      };
    }

    const customSource = apiMatch || initialCategory;
    if (customSource) {
      return {
        ...customSource,
        id: customSource.id || cleanId || 'symptoms',
        title: toEnglish(customSource.title || customSource.name) || 'Health Guidance',
        name: toEnglish(customSource.name || customSource.title) || 'Health Guidance',
        desc: customSource.desc || customSource.description || '',
        badge: customSource.badge || 'Clinical Guide',
        tags: customSource.tags || [],
        bgColor: customSource.bgColor || 'bg-[#F2F8F5]',
        borderColor: customSource.borderColor || 'border-emerald-200',
        textColor: customSource.textColor || 'text-[#059669]',
        iconColor: customSource.iconColor || 'text-[#059669]',
        icon: customSource.icon || Stethoscope
      };
    }

    return clientCategories[0];
  }, [categoryId, initialCategory, clientCategories, apiCategories]);

  const categoryQuickPrompts = useMemo(() => {
    const prompts = [];
    if (resolvedCategory.examplePrompt) {
      prompts.push(tx(resolvedCategory.examplePrompt));
    }
    if (Array.isArray(resolvedCategory.tags)) {
      resolvedCategory.tags.forEach((tag) => {
        prompts.push(tf('Tell me about {tag} in {title}', { tag: tx(tag), title: tx(resolvedCategory.title) }));
      });
    }
    return prompts;
  }, [resolvedCategory, tx, tf]);

  const Icon = resolvedCategory.icon || Stethoscope;

  const CATEGORY_BANNER_IMAGES = {
    symptoms: '/assets/healthsakhi/cat-symptoms.jpg',
    'personal-health': '/assets/healthsakhi/cat-personal-health.jpg',
    'private-health': '/assets/healthsakhi/cat-private-health.jpg',
    'health-schemes-india': '/assets/healthsakhi/cat-health-schemes.jpg',
    'nri-health': '/assets/healthsakhi/cat-nri-health.jpg',
    'family-health': '/assets/healthsakhi/family-hero.jpg',
    family: '/assets/healthsakhi/family-hero.jpg',
    research: '/assets/healthsakhi/cat-research.jpg',
    'womens-health': '/assets/healthsakhi/age-women.png',
    'mens-health': '/assets/healthsakhi/age-men.png',
    parenting: '/assets/healthsakhi/age-baby-child.png',
    'life-stages': '/assets/healthsakhi/age-teenage.png',
    'chronic-conditions': '/assets/healthsakhi/age-after-40.png',
    medicines: '/assets/healthsakhi/cat-medicines.jpg',
    'medicine-tests': '/assets/healthsakhi/cat-lab-tests.jpg',
  };
  const bannerImage =
    resolvedCategory.image ||
    CATEGORY_BANNER_IMAGES[String(resolvedCategory.id || '').toLowerCase()] ||
    '/assets/healthsakhi/cat-symptoms.jpg';

  const handleTopicClick = (promptText) => {
    setExternalPrompt({ text: promptText, nonce: Date.now() });
    const chatEl = document.getElementById('category-ai-chat');
    if (chatEl) {
      chatEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F8FAF9] text-slate-900 font-sans flex flex-col">
      <Header onNavigate={onNavigate} />

      <main className="flex-1">
        {/* Dynamic Category Banner */}
        <section className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-8 pt-4 sm:pt-6 pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#059669]/40 text-xs sm:text-sm font-bold text-slate-700 hover:text-[#059669] shadow-2xs transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t('nav', 'backToHome', 'Back to Categories')}</span>
            </button>

            <span className="text-xs font-semibold text-slate-500">
              {t('categories', 'title', 'Explore by Category')} /{' '}
              <span className="font-bold text-slate-800">{tx(resolvedCategory.title)}</span>
            </span>
          </div>

          <div
            className={`rounded-2xl sm:rounded-3xl border ${resolvedCategory.borderColor || 'border-emerald-200'} ${resolvedCategory.bgColor || 'bg-[#F2F8F5]'} p-4 sm:p-6 shadow-xs`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3 sm:gap-4">
                <div
                  className={`w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-white overflow-hidden flex items-center justify-center shrink-0 shadow-xs border border-white ${resolvedCategory.iconColor || 'text-[#059669]'}`}
                >
                  {bannerImage ? (
                    <img
                      src={bannerImage}
                      alt={tx(resolvedCategory.title)}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <Icon className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2]" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h1 className={`text-lg sm:text-2xl font-black tracking-tight ${resolvedCategory.textColor || 'text-[#059669]'}`}>
                      {tx(resolvedCategory.title)}
                    </h1>
                    {resolvedCategory.badge && (
                      <span
                        className={`text-[10px] sm:text-xs font-black px-2.5 py-0.5 rounded-full ${
                          resolvedCategory.isMain
                            ? 'bg-[#D81B60] text-white'
                            : 'bg-white/90 text-slate-700 border border-slate-200/80'
                        }`}
                      >
                        {tx(resolvedCategory.badge)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 font-medium max-w-3xl">
                    {tx(resolvedCategory.desc || resolvedCategory.description)}
                  </p>
                </div>
              </div>

              {/* Dynamic Topic Chips for Instant Card-Specific Chat */}
              {resolvedCategory.tags && resolvedCategory.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 mr-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#059669]" />
                    {tx("Topics:")}
                  </span>
                  {resolvedCategory.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleTopicClick(tf('Tell me about {tag} in {title}', { tag: tx(tag), title: tx(resolvedCategory.title) }))}
                      className="px-2.5 py-1 rounded-full bg-white hover:bg-[#059669] text-slate-700 hover:text-white border border-slate-200 hover:border-[#059669] text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                    >
                      {tx(tag)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dynamic Category Switcher Strip */}
            <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {clientCategories.map((cat) => {
                const isActive = cat.id === resolvedCategory.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onNavigate(`/category/${cat.id}`)}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#059669] text-white shadow-xs'
                        : 'bg-white/80 text-slate-600 hover:bg-white hover:text-[#059669] border border-slate-200/80'
                    }`}
                  >
                    {tx(cat.title)}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Question cards from approved documents (tap a card to read its answer) */}
        <HealthQuestionCards
          key={`cards-${resolvedCategory.id}`}
          categoryId={resolvedCategory.id}
          showLoading={QUESTION_CARD_CATEGORIES.has(resolvedCategory.id)}
        />

        {/* Card-Specific Interactive Micro-App */}
        <section className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-8 py-3">
          <CategoryMicroApp
            key={`microapp-${resolvedCategory.id}`}
            categoryId={resolvedCategory.id}
            category={resolvedCategory}
            onAskAI={handleTopicClick}
          />
        </section>

        {/* Card-Specific Dynamic Chat Assistant */}
        <div id="category-ai-chat" className="scroll-mt-20">
          <FloatingHealthChatbot
            key={resolvedCategory.id}
            inline={true}
            user={user}
            activeCategory={resolvedCategory}
            customQuickPrompts={categoryQuickPrompts}
            externalPrompt={externalPrompt}
          />
        </div>
      </main>

      <Footer
        onOpenDisclaimer={onOpenDisclaimer}
        onOpenAgeGate={onOpenAgeGate}
        onNavigate={onNavigate}
      />
    </div>
  );
}
