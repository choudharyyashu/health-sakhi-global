import React, { useState, useEffect } from 'react';
import { ArrowLeft, FileText, ShieldCheck, BookOpen } from 'lucide-react';
import { POLICY_DOCUMENTS } from '../data/policiesCatalog';
import { BRAND } from '../config/brand';
import { useLanguage } from '../context/LanguageContext';

export default function PoliciesPage({ initialPolicyId = 'privacy-policy', onBack, onOpenPrivacyCentre }) {
  const { tx } = useLanguage();
  const [selectedId, setSelectedId] = useState(initialPolicyId || 'privacy-policy');

  useEffect(() => {
    if (initialPolicyId && POLICY_DOCUMENTS.some((p) => p.id === initialPolicyId)) {
      setSelectedId(initialPolicyId);
    }
  }, [initialPolicyId]);

  const activePolicy = POLICY_DOCUMENTS.find((p) => p.id === selectedId) || POLICY_DOCUMENTS[0];

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-slate-900">
      <header className="bg-white border-b border-emerald-950/10 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-emerald-200 bg-[#F4F9F6] text-xs font-bold text-[#059669] hover:bg-[#EBF5F0] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{tx("Back to Home")}</span>
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-black text-slate-900">{tx(BRAND.name)} {tx("Compliance & Policy Library")}</h1>
              <p className="text-[11px] text-slate-500">{tx("15 Governance, DPDP, Clinical Safety & Editorial Policies")}</p>
            </div>
          </div>

          {onOpenPrivacyCentre && (
            <button
              type="button"
              onClick={onOpenPrivacyCentre}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#2E8B57] hover:bg-[#247147] text-white text-xs font-bold cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{tx("My Privacy Centre")}</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-emerald-950/10 p-3 shadow-xs h-fit">
          <div className="px-2.5 py-2 border-b border-slate-100 mb-2 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#2E8B57]" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-700">{tx("All 15 Policies")}</span>
          </div>
          <div className="space-y-1 max-h-[70vh] overflow-y-auto pr-1">
            {POLICY_DOCUMENTS.map((doc) => {
              const isActive = doc.id === activePolicy.id;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedId(doc.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-colors cursor-pointer flex items-start gap-2.5 ${
                    isActive
                      ? 'bg-[#EBF5F0] text-[#059669] font-bold'
                      : 'text-slate-700 hover:bg-slate-50 font-medium'
                  }`}
                >
                  <span className="text-[11px] font-mono text-slate-400 shrink-0 mt-0.5">{String(doc.number).padStart(2, '0')}</span>
                  <div>
                    <div>{tx(doc.title)}</div>
                    <div className="text-[10px] text-slate-400 font-normal">{tx(doc.category)}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="lg:col-span-8 bg-white rounded-2xl border border-emerald-950/10 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EBF5F0] text-[#059669] text-[11px] font-bold">
              <FileText className="w-3.5 h-3.5" />
              <span>{tx("Policy")} {activePolicy.number} {tx("of 15 •")} {tx(activePolicy.category)}</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900">{tx(activePolicy.title)}</h2>
            <p className="text-sm text-slate-600">{tx(activePolicy.summary)}</p>
          </div>

          <div className="space-y-5">
            {activePolicy.sections.map((sec, idx) => (
              <div key={idx} className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">{tx(sec.heading)}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{tx(sec.body)}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
