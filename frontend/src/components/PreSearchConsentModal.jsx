import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function PreSearchConsentModal({ isOpen, onConfirm, onCancel, onOpenPolicies }) {
  const { tx } = useLanguage();
  const [isAdult, setIsAdult] = useState(false);
  const [consentProcessing, setConsentProcessing] = useState(false);
  const [optionalMarketing, setOptionalMarketing] = useState(false);

  if (!isOpen) return null;

  const canContinue = isAdult && consentProcessing;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl border border-emerald-950/10">
        <div className="px-6 py-4 bg-[#F4F9F6] border-b border-emerald-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#2E8B57]" />
            <h2 className="text-base font-black text-slate-900">{tx("Your Privacy Matters")}</h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-full hover:bg-emerald-100 text-slate-500 cursor-pointer"
            aria-label={tx("Close Consent Screen")}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs sm:text-sm text-slate-700">
          <p className="leading-relaxed">
            {tx("HealthSakhi uses the information you enter to provide")} <strong>{tx("AI-assisted health education")}</strong>.
          </p>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2 text-xs">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              {tx("Please")} <strong>{tx("do not enter your name, Aadhaar number, address, or other identifying information")}</strong> {tx("in your health question.")}
            </span>
          </div>

          <div className="space-y-2.5 pt-1 text-xs">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isAdult}
                onChange={(e) => setIsAdult(e.target.checked)}
                className="mt-0.5 accent-[#2E8B57]"
              />
              <span>{tx("I am 18 years of age or older.")}</span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={consentProcessing}
                onChange={(e) => setConsentProcessing(e.target.checked)}
                className="mt-0.5 accent-[#2E8B57]"
              />
              <span>{tx("I consent to the processing of my health question for the stated educational purpose.")}</span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer text-slate-500">
              <input
                type="checkbox"
                checked={optionalMarketing}
                onChange={(e) => setOptionalMarketing(e.target.checked)}
                className="mt-0.5 accent-[#2E8B57]"
              />
              <span>{tx("(Optional) I would like to receive general health education updates.")}</span>
            </label>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                if (onOpenPolicies) onOpenPolicies('dpdp-consent-notice');
              }}
              className="text-xs font-bold text-[#2E8B57] hover:underline cursor-pointer"
            >
              {tx("Read Privacy Notice & Data Rights")}
            </button>

            <button
              type="button"
              disabled={!canContinue}
              onClick={() => {
                try {
                  sessionStorage.setItem('healthsakhi_ai_consent_ack', 'true');
                } catch {
                  // ignore
                }
                onConfirm();
              }}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                canContinue
                  ? 'bg-[#2E8B57] hover:bg-[#247147] text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              {tx("Confirm & Continue")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
