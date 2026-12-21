import React from 'react';
import { BRAND } from '../../config/brand';

/**
 * CardFooter — Health2App™ Brand & Medical Content Standard v1.2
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
  const isApproved = reviewStatus === 'approved' && Boolean(reviewDate);
  const statusLabel = isApproved ? `Medically reviewed: ${reviewDate}` : 'Review pending';

  return (
    <footer className={`mt-4 pt-3 border-t border-slate-200 text-[11px] leading-relaxed text-slate-600 space-y-1 ${className}`}>
      <p className="font-semibold text-[#164E3B]">
        {BRAND.fullName} · {BRAND.editorialSignature}
      </p>
      <p>Medical content developed under the editorial guidance of Dr. Pratap Madhukar.</p>
      <p>For health education only. Not a substitute for medical consultation, diagnosis or treatment.</p>
      <p>In an emergency, call your local emergency number or go to the nearest emergency department.</p>
      <p className="font-medium text-slate-700">
        Content ID: {contentId} · Version: {version} · {statusLabel} · Locale: {locale.toUpperCase()}
      </p>
    </footer>
  );
}
