import React from 'react';
import { BRAND } from '../../config/brand';
import { useLanguage } from '../../context/LanguageContext';

/**
 * CardFooter — HealthSakhi Brand & Medical Content Standard v1.2
 * Displays exact editorial footer and review status.
 * Shows "Medically reviewed: DD MMM YYYY" ONLY when human approval is recorded for this exact version & locale.
 */
export default function CardFooter({
  contentId = 'H2A-APP-0000',
  version = '1.0',
  reviewStatus = 'pending',
  reviewDate = null,
  locale = 'en',
  className = '',
}) {
  const { tx } = useLanguage();
  const isApproved = reviewStatus === 'approved' && Boolean(reviewDate);
  const statusLabel = isApproved ? `Medically reviewed: ${reviewDate}` : 'Review pending';

  return (
    <footer className={`mt-4 pt-3 border-t border-slate-200 text-[11px] leading-relaxed text-slate-600 space-y-1 ${className}`}>
      <p className="font-semibold text-[#164E3B]">
        {tx(BRAND.fullName)} · {tx(BRAND.editorialSignature)}
      </p>
      <p>{tx("Medical content developed under the editorial guidance of Dr. Pratap Madhukar.")}</p>
      <p>{tx("For health education only. Not a substitute for medical consultation, diagnosis or treatment.")}</p>
      <p>{tx("In an emergency, call your local emergency number or go to the nearest emergency department.")}</p>
      <p className="font-medium text-slate-700">
        {tx("Content ID:")} {contentId} {tx("· Version:")} {version} · {tx(statusLabel)} {tx("· Locale:")} {locale.toUpperCase()}
      </p>
      <p className="text-[10px] text-slate-500 pt-0.5">{tx("AI can make mistakes.")}</p>
    </footer>
  );
}
