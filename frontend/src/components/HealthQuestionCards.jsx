import React, { useEffect, useState } from 'react';
import { AlertTriangle, ChevronDown, CircleHelp, Search, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { apiUrl } from '../config/api';

const ANSWER_SECTIONS = [
  { field: 'emergency', label: 'Emergency: get help now', box: 'bg-rose-50 border-rose-300 text-rose-900', alert: true },
  { field: 'urgent', label: 'See a doctor urgently', box: 'bg-amber-50 border-amber-300 text-amber-950' },
  { field: 'safeSteps', label: 'What to do now', box: 'bg-emerald-50 border-emerald-200 text-emerald-950' },
  { field: 'avoid', label: 'What not to do', box: 'bg-slate-50 border-slate-200 text-slate-800' },
  { field: 'commonCauses', label: 'Common causes', box: 'bg-white border-slate-200 text-slate-700' },
  { field: 'otherCauses', label: 'Less common but serious causes', box: 'bg-white border-slate-200 text-slate-700' },
  { field: 'ageNote', label: 'Age and special groups', box: 'bg-white border-slate-200 text-slate-700' },
];

const chipClass = (active) =>
  `px-3 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
    active
      ? 'bg-[#059669] text-white border-[#059669]'
      : 'bg-white text-slate-700 border-slate-200 hover:border-[#059669] hover:text-[#059669]'
  }`;

// Last answer from the server per category: shown at once on the next visit while it is refreshed
const lastLoaded = new Map();

/** Question cards for one category. Answers come from approved documents, not from AI. */
export default function HealthQuestionCards({ categoryId, showLoading = false }) {
  const { tx, currentLang } = useLanguage();
  const [data, setData] = useState(() => lastLoaded.get(categoryId) ?? null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [group, setGroup] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    fetch(apiUrl(`/api/health-cards?category=${encodeURIComponent(categoryId)}`), { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((result) => {
        lastLoaded.set(categoryId, result);
        if (!controller.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [categoryId, attempt]);

  // Nothing approved yet: the rest of the category page still works on its own
  if (data ? data.cards.length === 0 : !failed && !showLoading) return null;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const groupLabelById = new Map((data?.groups || []).map((g) => [g.id, g.label || '']));
  const matchesQuery = (card) => {
    if (!normalizedQuery) return true;
    const fields = [
      card.question,
      card.title,
      card.quickAnswer,
      card.emergency,
      card.urgent,
      card.safeSteps,
      card.avoid,
      card.commonCauses,
      card.otherCauses,
      card.ageNote,
      groupLabelById.get(card.group),
      card.hi?.question,
      card.hi?.title,
      card.hi?.quickAnswer,
      card.hi?.commonCauses,
    ];
    return fields.some((v) => v && String(v).toLowerCase().includes(normalizedQuery));
  };
  const cards = data
    ? data.cards.filter((c) => (group === 'all' || c.group === group) && matchesQuery(c))
    : [];
  // Hindi is sent only for doctor-approved translations; every other card stays in English
  const isTranslated = (card) => currentLang === 'HI' && Boolean(card.hi);
  const showEnglishNote = currentLang !== 'EN' && cards.some((c) => !isTranslated(c));

  return (
    <section className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-8 py-3">
    <div className="bg-white rounded-3xl border border-emerald-200/90 p-4 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-base sm:text-lg font-black text-slate-900">
            <CircleHelp className="w-5 h-5 text-[#059669] shrink-0" />
            {tx('Common Questions & Answers')}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            {tx('Tap a question to read its answer.')}
            {showEnglishNote && ` ${tx(cards.some(isTranslated) ? 'Some questions are in English for now.' : 'Questions and answers are in English for now.')}`}
          </p>
        </div>

        {data && data.cards.length > 0 && (
          <div className="relative w-full sm:w-80 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setOpenId(null);
              }}
              placeholder={tx('Search disease, symptom, or keyword...')}
              aria-label={tx('Search questions by disease or keyword')}
              className="w-full pl-9 pr-9 py-2.5 rounded-full border border-emerald-200 bg-[#F8FAF9] text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#059669] focus:bg-white focus:ring-2 focus:ring-emerald-100 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setOpenId(null);
                }}
                aria-label={tx('Clear search')}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {failed && (
        <div role="alert" className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
          <span>{tx('Questions could not be loaded. Please try again.')}</span>
          <button type="button" onClick={() => setAttempt((n) => n + 1)} className={chipClass(false)}>
            {tx('Try again')}
          </button>
        </div>
      )}
      {!data && !failed && <p role="status" className="text-sm text-slate-500">{tx('Loading questions...')}</p>}

      {data && data.groups.length > 1 && (
        <div role="group" aria-label={tx('Filter questions')} className="flex flex-wrap gap-2">
          {[{ id: 'all', label: 'All questions' }, ...data.groups].map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={group === g.id}
              onClick={() => {
                setGroup(g.id);
                setOpenId(null);
              }}
              className={chipClass(group === g.id)}
            >
              {tx(g.label)}
            </button>
          ))}
        </div>
      )}

      {data && cards.length === 0 && normalizedQuery && (
        <div className="p-6 rounded-2xl border border-dashed border-emerald-200 bg-[#F8FAF9] text-center space-y-2">
          <p className="text-sm font-semibold text-slate-700">
            {tx('No matching questions found for')} "{searchQuery}"
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className={chipClass(false)}
          >
            {tx('Clear search')}
          </button>
        </div>
      )}

      {cards.length > 0 && (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
          {cards.map((card) => {
            const isOpen = openId === card.id;
            const text = isTranslated(card) ? card.hi : card;
            const groupLabel = data.groups.find((g) => g.id === card.group)?.label;
            return (
              <li
                key={card.id}
                className={`rounded-2xl border transition-colors ${
                  isOpen ? 'md:col-span-2 border-[#059669] bg-[#F8FCFA]' : 'border-slate-200 bg-[#F8FAF9] hover:border-[#059669]'
                }`}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`answer-${card.id}`}
                    onClick={() => setOpenId(isOpen ? null : card.id)}
                    className="w-full flex items-center justify-between gap-3 p-4 text-start cursor-pointer"
                  >
                    <span className="min-w-0">
                      <span className="block text-sm sm:text-base font-bold text-slate-900">{text.title}</span>
                      <span className="block mt-0.5 text-xs font-medium text-slate-500">{tx(groupLabel)}</span>
                    </span>
                    <ChevronDown className={`w-5 h-5 text-[#059669] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                </h3>
                {isOpen && (
                  <div id={`answer-${card.id}`} className="px-4 pb-4 space-y-3">
                    <p className="text-sm sm:text-base leading-relaxed text-slate-800">{text.quickAnswer}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {ANSWER_SECTIONS.filter((s) => text[s.field]).map((s) => (
                        <div key={s.field} className={`p-3 rounded-xl border ${s.box} ${s.alert ? 'md:col-span-2' : ''}`}>
                          <h4 className="flex items-center gap-1.5 text-xs font-black">
                            {s.alert && <AlertTriangle className="w-4 h-4 shrink-0" />}
                            {tx(s.label)}
                          </h4>
                          <p className="mt-1 text-sm leading-relaxed">{text[s.field]}</p>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-slate-500">
                      {tx("Health education only. This does not replace a doctor's examination.")}
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
    </section>
  );
}
