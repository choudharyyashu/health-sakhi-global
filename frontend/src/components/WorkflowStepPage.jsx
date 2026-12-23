import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  MessageSquareText,
  Activity,
  FileCheck2,
  Mic,
  FileText,
  Languages,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ClipboardList,
  Sparkles
} from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import { BRAND } from '../config/brand';
import { useLanguage } from '../context/LanguageContext';

const WORKFLOW_STEPS = [
  {
    id: 'describe-symptoms',
    number: '01',
    shortTitle: 'Describe Symptoms',
    title: 'Describe Your Symptoms',
    tag: 'Text, Voice or Report',
    badgeBg: 'bg-[#EBF5F0] border-emerald-200 text-[#059669]',
    icon: MessageSquareText,
    subtitle:
      'Share what you are experiencing in plain, everyday language using text, voice dictation across 6 languages, or by attaching lab reports.'
  },
  {
    id: 'clinical-guidance',
    number: '02',
    shortTitle: 'Human Digital Medical Guidance',
    title: 'Human Digital Medical Guidance & Matching',
    tag: 'Co-Intelligence AI',
    badgeBg: 'bg-[#F0FDFA] border-teal-200 text-[#0F766E]',
    icon: Activity,
    subtitle:
      'Symptoms are cross-referenced against 1,000+ physician-curated conditions and ICMR/WHO guidance protocols to stratify urgency into Red, Yellow, or Green.'
  },
  {
    id: 'actionable-guidance',
    number: '03',
    shortTitle: 'Actionable Guidance',
    title: 'Receive Actionable Guidance',
    tag: 'Evidence Guidance',
    badgeBg: 'bg-[#EBF5F0] border-emerald-200 text-[#059669]',
    icon: FileCheck2,
    subtitle:
      'Get a concise ~100-word clinical briefing with safe home-care steps, actions to avoid, and an interactive doctor visit preparation checklist.'
  }
];

const EXAMPLE_INPUTS = [
  {
    label: 'English',
    text: '"Severe right-sided throbbing headache with light sensitivity since yesterday morning"'
  },
  {
    label: 'Hindi / Hinglish',
    text: '"Kal shaam se tez bukhar aur gale mein kharash hai, thakan bhi lag rahi hai"'
  },
  {
    label: 'Lab Report Context',
    text: '"Attached CBC & HbA1c PDF: Fasting sugar 142 mg/dL, HbA1c 7.1% — what should I ask my doctor?"'
  }
];

const GUIDANCE_LEVELS = [
  {
    level: 'RED — Immediate Emergency',
    border: 'border-rose-200 bg-rose-50/70',
    badge: 'bg-rose-600 text-white',
    action: 'Call emergency services (108 / 112) or visit the nearest ER immediately.',
    examples: 'Chest pain radiating to arm/jaw, sudden shortness of breath, slurred speech, uncontrolled bleeding.'
  },
  {
    level: 'YELLOW — Caution (24–48 Hours)',
    border: 'border-amber-200 bg-amber-50/70',
    badge: 'bg-amber-500 text-white',
    action: 'Schedule a physician consultation within 24 to 48 hours and monitor red-flag changes.',
    examples: 'Persistent fever > 2 days, acute migraine with aura, burning urination, worsening cough.'
  },
  {
    level: 'GREEN — Safe Self-Care',
    border: 'border-emerald-200 bg-emerald-50/70',
    badge: 'bg-[#059669] text-white',
    action: 'Supportive home-care, hydration, rest, and routine follow-up if symptoms persist.',
    examples: 'Mild seasonal cold, minor muscle soreness after exercise, mild transient fatigue.'
  }
];

const INITIAL_CHECKLIST = [
  { id: 'onset', label: 'Note exact symptom onset date, duration, and triggers', checked: true },
  { id: 'meds', label: 'List current medications, supplements, and known allergies', checked: false },
  { id: 'vitals', label: 'Record latest temperature, blood pressure, or blood sugar readings', checked: false },
  { id: 'reports', label: 'Keep recent lab PDFs or discharge summaries ready for review', checked: false },
  { id: 'questions', label: 'Write down top 2 questions to ask your physician during the visit', checked: false }
];

export default function WorkflowStepPage({
  stepId = 'describe-symptoms',
  onNavigate,
  onOpenDisclaimer,
  onOpenAgeGate
}) {
  const { tx } = useLanguage();
  const activeStep =
    WORKFLOW_STEPS.find((s) => s.id === stepId) || WORKFLOW_STEPS[0];
  const ActiveIcon = activeStep.icon;
  const [checklist, setChecklist] = useState(INITIAL_CHECKLIST);

  const toggleChecklistItem = (id) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const goToCategories = () => {
    if (onNavigate) {
      onNavigate('/');
      setTimeout(() => {
        const el = document.getElementById('library');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } else {
      window.location.href = '/#library';
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F8FAF9] text-slate-900 font-sans flex flex-col">
      <Header onNavigate={onNavigate} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Top Back Button & Step Switcher Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <button
            type="button"
            onClick={() => (onNavigate ? onNavigate('/') : (window.location.href = '/'))}
            className="inline-flex items-center gap-2 self-start px-4 py-2 rounded-full bg-white border border-emerald-200 text-xs sm:text-sm font-bold text-[#059669] hover:bg-emerald-50 transition-colors shadow-2xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{tx("Back to Home")}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {WORKFLOW_STEPS.map((step) => {
              const isActive = step.id === activeStep.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() =>
                    onNavigate
                      ? onNavigate(`/workflow/${step.id}`)
                      : (window.location.href = `/workflow/${step.id}`)
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#059669] text-white border-[#059669] shadow-sm'
                      : 'bg-white text-slate-700 border-emerald-200 hover:border-[#059669]/50 hover:text-[#059669]'
                  }`}
                >
                  <span className="font-mono opacity-80">{step.number}</span>
                  <span>{tx(step.shortTitle)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hero Card for Active Workflow Step */}
        <section className="bg-white rounded-3xl p-6 sm:p-10 border border-emerald-950/10 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#EBF5F0] border border-emerald-200 flex items-center justify-center text-[#059669]">
                <ActiveIcon className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-emerald-700">
                  {tx("Step")} {activeStep.number} • {tx(BRAND.name)} {tx("Clinical Workflow")}
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {tx(activeStep.title)}
                </h1>
              </div>
            </div>
            <span className={`text-xs font-black px-3.5 py-1.5 rounded-full border ${activeStep.badgeBg}`}>
              {tx(activeStep.tag)}
            </span>
          </div>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-medium max-w-3xl">
            {tx(activeStep.subtitle)}
          </p>

          {/* Step 01 Content */}
          {activeStep.id === 'describe-symptoms' && (
            <div className="space-y-6 pt-2">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-[#F8FAF9] border border-emerald-100 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-black text-slate-900">
                    <Languages className="w-4 h-4 text-[#059669]" />
                    <span>{tx("6-Language Text & Voice")}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {tx("Type or dictate naturally in English, Hindi, Marathi, Gujarati, Bengali, or Arabic (RTL supported).")}
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-[#F8FAF9] border border-emerald-100 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-black text-slate-900">
                    <Mic className="w-4 h-4 text-[#059669]" />
                    <span>{tx("Voice Dictation")}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {tx("Hands-free speech input converts everyday symptom descriptions without requiring medical terminology.")}
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-[#F8FAF9] border border-emerald-100 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-black text-slate-900">
                    <FileText className="w-4 h-4 text-[#D81B60]" />
                    <span>{tx("Lab Report Context")}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {tx("Attach blood test PDFs or clinical snapshots so guidance accounts for your report values.")}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-sm font-black uppercase tracking-wider text-slate-700">
                  {tx("Example Symptom Inputs")}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {EXAMPLE_INPUTS.map((ex) => (
                    <div
                      key={ex.label}
                      className="p-4 rounded-2xl bg-[#F4F9F6] border border-emerald-200/70 space-y-1.5"
                    >
                      <span className="text-[11px] font-black text-[#059669] uppercase tracking-wide">
                        {tx(ex.label)}
                      </span>
                      <p className="text-xs font-semibold text-slate-800 leading-relaxed">{tx(ex.text)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 02 Content */}
          {activeStep.id === 'clinical-guidance' && (
            <div className="space-y-5 pt-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F766E] bg-[#F0FDFA] border border-teal-200 px-4 py-2.5 rounded-2xl">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  {tx("Zero-Hallucination Clinical Guard: Curated against 1,000+ conditions & ICMR/WHO emergency red-flag criteria.")}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {GUIDANCE_LEVELS.map((tier) => (
                  <div
                    key={tier.level}
                    className={`p-5 rounded-2xl border ${tier.border} space-y-3 flex flex-col justify-between`}
                  >
                    <div className="space-y-2">
                      <span className={`inline-block text-[11px] font-black px-2.5 py-1 rounded-full ${tier.badge}`}>
                        {tx(tier.level)}
                      </span>
                      <p className="text-xs font-bold text-slate-900 leading-relaxed">{tx(tier.action)}</p>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      <strong>{tx("Examples:")}</strong> {tx(tier.examples)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 03 Content */}
          {activeStep.id === 'actionable-guidance' && (
            <div className="space-y-6 pt-2">
              <div className="p-5 rounded-2xl bg-[#F4F9F6] border border-emerald-200 space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-[#059669] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    {tx("~100-Word Clinical Briefing Overview")}
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-emerald-200 text-emerald-800">
                    {tx("Structured & Non-Diagnostic")}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                  {tx("Every assessment summarizes likely clinical context in ~100 calm, jargon-free words—highlighting immediate urgency, supportive home-care, harmful actions to avoid, and targeted questions for your doctor.")}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-2.5">
                  <div className="flex items-center gap-2 text-sm font-black text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{tx("Safe Home-Care Steps")}</span>
                  </div>
                  <ul className="text-xs text-slate-700 space-y-1.5 list-disc pl-4 font-medium">
                    <li>{tx("Rest in a quiet, dimly lit room with a cool compress if light-sensitive.")}</li>
                    <li>{tx("Maintain steady oral hydration (ORS or plain water) in small sips.")}</li>
                    <li>{tx("Track symptom frequency and triggers until your consultation.")}</li>
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-rose-50/60 border border-rose-200 space-y-2.5">
                  <div className="flex items-center gap-2 text-sm font-black text-rose-900">
                    <XCircle className="w-4 h-4 text-rose-600" />
                    <span>{tx("What NOT To Do")}</span>
                  </div>
                  <ul className="text-xs text-slate-700 space-y-1.5 list-disc pl-4 font-medium">
                    <li>{tx("Do not take repeated over-the-counter painkillers without checking blood pressure.")}</li>
                    <li>{tx("Do not ignore sudden neurological red flags (vision loss, weakness, confusion).")}</li>
                    <li>{tx("Do not start leftover antibiotics or prescription drugs without medical review.")}</li>
                  </ul>
                </div>
              </div>

              {/* Interactive Doctor Visit Preparation Checklist */}
              <div className="p-5 rounded-2xl bg-white border border-emerald-200 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-sm font-black text-slate-900">
                    <ClipboardList className="w-4 h-4 text-[#059669]" />
                    <span>{tx("Interactive Doctor Visit Preparation Checklist")}</span>
                  </div>
                  <span className="text-[11px] font-bold text-[#059669]">
                    {checklist.filter((c) => c.checked).length} / {checklist.length} {tx("ready")}
                  </span>
                </div>
                <div className="space-y-2">
                  {checklist.map((item) => (
                    <label
                      key={item.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F8FAF9] border border-slate-200/80 hover:border-emerald-300 cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => toggleChecklistItem(item.id)}
                        className="w-4 h-4 accent-[#059669] rounded cursor-pointer"
                      />
                      <span
                        className={`text-xs font-semibold ${
                          item.checked ? 'line-through text-slate-400' : 'text-slate-800'
                        }`}
                      >
                        {tx(item.label)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Bottom CTA Row */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              <span>{tx("Educational clinical guidance only — not a medical diagnosis.")}</span>
            </div>
            <button
              type="button"
              onClick={goToCategories}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#059669] hover:bg-[#047857] text-white text-xs sm:text-sm font-black shadow-sm transition-all cursor-pointer"
            >
              <span>{tx("Try Live Symptom Categories")}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </main>

      <Footer
        onOpenDisclaimer={onOpenDisclaimer}
        onOpenAgeGate={onOpenAgeGate}
        onNavigate={onNavigate}
      />
    </div>
  );
}
