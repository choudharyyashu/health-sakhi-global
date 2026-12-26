import React, { useEffect, useRef } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

/** Tells the admin whether a document gives the website any question cards. */
export default function QuestionCardSummary({ title, summary, onClose }) {
  const { tx } = useLanguage();
  const boxRef = useRef(null);
  const isWarning = Boolean(summary) && (summary.ready === 0 || summary.incomplete.length > 0);

  // The box can open outside the visible part of a long admin page
  useEffect(() => {
    if (isWarning) boxRef.current?.scrollIntoView({ block: 'center' });
  }, [isWarning, summary]);

  if (!summary) return null;
  const { ready, incomplete } = summary;
  const Icon = isWarning ? AlertTriangle : CheckCircle2;

  return (
    <div
      ref={boxRef}
      role={isWarning ? 'alert' : 'status'}
      className={`p-3 rounded-xl border text-xs font-medium flex items-start gap-2.5 ${
        isWarning ? 'bg-amber-50 border-amber-300 text-amber-950' : 'bg-emerald-50 border-emerald-200 text-emerald-900'
      }`}
    >
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
      <div className="min-w-0 flex-1 space-y-1 break-words">
        {title && <p className="font-black">{title}</p>}
        <p className="font-bold">
          {ready > 0 ? `${tx('Question cards ready for the website')}: ${ready}` : tx('No question cards were found in this document.')}
        </p>
        {ready === 0 && incomplete.length === 0 && (
          <p>
            {tx('It will not add any questions to the website. Each card needs a number and title line such as "001 | Baby has fever", then the headings "Quick answer" and "Warning signs — emergency".')}
          </p>
        )}
        {incomplete.length > 0 && (
          <>
            <p>
              {tx('Cards left out because "Quick answer" or "Warning signs — emergency" is missing')}: {incomplete.length}
            </p>
            <ul className="list-disc ps-4 max-h-32 overflow-y-auto">
              {incomplete.map((card) => <li key={card}>{card}</li>)}
            </ul>
          </>
        )}
      </div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label={tx('Close')} className="p-1 -m-1 shrink-0 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
