import React from 'react';
import { Brain, Stethoscope, Clock, BookOpen, Cpu } from 'lucide-react';
import { BRAND } from '../../config/brand';

/**
 * FiveStrengths — Health2App™ Brand & Medical Content Standard v1.2
 * Displays the five core strengths with uniform 1.5px outline icons,
 * configurable years_experience, strength summary, italic AI statement, and founder credit.
 */
export default function FiveStrengths({ className = '' }) {
  const items = [
    { icon: Brain, title: 'Human Intelligence', desc: 'Thought, reasoning and judgement.' },
    { icon: Stethoscope, title: 'Medical Wisdom', desc: 'Knowledge earned in clinical practice.' },
    { icon: Clock, title: 'Clinical Experience', desc: `${BRAND.years_experience}+ years.` },
    { icon: BookOpen, title: 'Latest Medical Research', desc: 'Evidence and current guidelines.' },
    { icon: Cpu, title: 'Artificial Intelligence', desc: 'Search, editing, translation and presentation.' },
  ];

  return (
    <section className={`py-10 px-4 bg-[#EDF5F1] ${className}`}>
      <div className="max-w-5xl mx-auto text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#164E3B] mb-2">
          {BRAND.editorialSignature}
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-[#1F2937]">
          {BRAND.editorialPhilosophyTitle}
        </h2>
        <p className="mt-2 text-sm sm:text-base text-[#1F2937]/80 max-w-2xl mx-auto">
          {BRAND.editorialPhilosophyBody}
        </p>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-left">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-white rounded-xl p-4 border border-emerald-900/10 shadow-xs">
                <Icon className="w-5 h-5 text-[#164E3B] mb-2" strokeWidth={1.5} />
                <h3 className="text-sm font-semibold text-[#1F2937]">{item.title}</h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-sm font-semibold text-[#164E3B]">{BRAND.fiveStrengthsSummary}</p>
        <p className="mt-1 text-xs italic text-slate-600">{BRAND.aiDisclosure}</p>
        <p className="mt-1 text-xs font-semibold text-[#1F2937]">{BRAND.founderCredit}</p>
      </div>
    </section>
  );
}
