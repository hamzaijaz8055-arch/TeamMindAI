import React from 'react';
import { ArrowRight } from 'lucide-react';
import { OB_THEORY_GUIDES } from '../data/obTheories';

interface TheoriesViewProps {
  onOpenAnalyzer: () => void;
}

export const TheoriesView: React.FC<TheoriesViewProps> = ({ onOpenAnalyzer }) => {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="font-display text-lg font-bold text-[#0B1E3D]">
            Organizational Behavior Frameworks
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            TeamMind AI evaluates these six established frameworks on every case and selectively applies only the theories directly supported by the workplace scenario.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAnalyzer}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1E3D] hover:bg-[#132E5B] text-white text-xs sm:text-sm font-medium whitespace-nowrap shrink-0"
        >
          <span>Analyze a Workplace Problem</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {OB_THEORY_GUIDES.map((guide, index) => (
          <article
            key={guide.name}
            className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div className="flex items-baseline justify-between gap-3 border-b border-slate-100 pb-3">
              <h2 className="font-display text-base font-bold text-[#0B1E3D]">
                <span className="font-mono text-xs text-[#1D4ED8] mr-2 tabular-nums">
                  0{index + 1}.
                </span>
                {guide.name}
              </h2>
              <span className="text-xs text-slate-500 shrink-0">
                {guide.theorist}
              </span>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              {guide.corePremise}
            </p>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#1D4ED8]">
                When Applied by TeamMind AI
              </p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {guide.whenRelevant}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-700">
                  Observable Indicators
                </p>
                <ul className="space-y-1 text-xs text-slate-600 leading-relaxed">
                  {guide.diagnosticIndicators.map((ind, idx) => (
                    <li key={idx}>· {ind}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-700">
                  Management Levers
                </p>
                <ul className="space-y-1 text-xs text-slate-600 leading-relaxed">
                  {guide.managementLevers.map((lev, idx) => (
                    <li key={idx}>· {lev}</li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
};
