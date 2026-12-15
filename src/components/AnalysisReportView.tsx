import React, { useState } from 'react';
import {
  Check,
  Copy,
  Printer,
  RotateCcw,
  AlertTriangle,
  MessageSquare,
  ClipboardList,
  BookOpen,
} from 'lucide-react';
import type { AnalyzedCaseRecord } from '../types/analysis';
import { formatReportAsMarkdown, formatShortDate } from '../utils/storage';

interface AnalysisReportViewProps {
  record: AnalyzedCaseRecord;
  onNewAnalysis: () => void;
}

type ReportTab = 'all' | 'diagnostics' | 'action_plan' | 'coach';

export const AnalysisReportView: React.FC<AnalysisReportViewProps> = ({
  record,
  onNewAnalysis,
}) => {
  const [activeTab, setActiveTab] = useState<ReportTab>('all');
  const [copiedReport, setCopiedReport] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  const { report } = record;
  const severity = report.problemIdentification.severityLevel;
  const severityTextClass =
    severity === 'Critical'
      ? 'text-red-700'
      : severity === 'High'
        ? 'text-amber-700'
        : 'text-sky-700';

  const handleCopyFullReport = async () => {
    try {
      await navigator.clipboard.writeText(formatReportAsMarkdown(record));
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleCopyConversationScript = async () => {
    const c = report.conversationCoach;
    const scriptText = [
      `Objective: ${c.objective}`,
      '',
      `Opening Statement:\n"${c.openingStatement}"`,
      '',
      'Exploration Questions:',
      ...c.explorationQuestions.map((q, i) => `${i + 1}. "${q}"`),
      '',
      `Alignment & Expectations:\n"${c.alignmentScript}"`,
      '',
      `Closing & Next Steps:\n"${c.closingAndNextSteps}"`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(scriptText);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const showDiagnostics = activeTab === 'all' || activeTab === 'diagnostics';
  const showActionPlan = activeTab === 'all' || activeTab === 'action_plan';
  const showCoach = activeTab === 'all' || activeTab === 'coach';

  return (
    <div className="space-y-6">
      {/* Report Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-medium text-[#1D4ED8]">{record.department}</span>
              <span aria-hidden="true">·</span>
              <span>{record.category}</span>
              <span aria-hidden="true">·</span>
              <span className={`font-medium ${severityTextClass}`}>
                {severity} Operational Priority
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {formatShortDate(record.createdAt)}
              </span>
              {record.isSampleCase && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Demonstration Case</span>
                </>
              )}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1E3D] text-balance">
              {report.caseTitle}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Submitted situation: "{record.description}"
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 no-print">
            <button
              type="button"
              onClick={handleCopyFullReport}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors whitespace-nowrap"
            >
              {copiedReport ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Copied Report</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Report</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={onNewAnalysis}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B1E3D] hover:bg-[#132E5B] text-white text-xs font-medium transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Analysis</span>
            </button>
          </div>
        </div>

        {/* Interactive Section Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit no-print">
          {(
            [
              { id: 'all', label: 'Complete Report' },
              { id: 'diagnostics', label: 'Diagnosis & OB Theories' },
              { id: 'action_plan', label: 'Recommendations & Action Plan' },
              { id: 'coach', label: 'Conversation Coach' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-[#0B1E3D] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1E3D]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* SECTION 1: Problem Identification, Root Causes & Behavioral Factors */}
      {showDiagnostics && (
        <>
          <section className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200">
            {/* Problem Identification */}
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <h3 className="font-display text-base font-semibold text-[#0B1E3D]">
                  01. Problem Identification
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {report.problemIdentification.summary}
                </p>
              </div>
              <div className="space-y-2 pt-1">
                <p className="text-xs font-medium text-slate-500">
                  Observable Workplace Symptoms
                </p>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {report.problemIdentification.keySymptoms.map((symptom, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <span className="font-mono text-xs text-[#1D4ED8] pt-0.5 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{symptom}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Root Causes */}
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <h3 className="font-display text-base font-semibold text-[#0B1E3D]">
                  02. Root Causes
                </h3>
                <p className="text-xs text-slate-500">
                  Structural, process, and alignment drivers behind the visible friction
                </p>
              </div>
              <div className="divide-y divide-slate-100">
                {report.rootCauses.map((rc, idx) => (
                  <div key={idx} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[#0B1E3D]">
                        {rc.cause}
                      </h4>
                      <span className="text-xs text-slate-500">{rc.category}</span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {rc.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Employee Behavioral Factors */}
            <div className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="space-y-1">
                  <h3 className="font-display text-base font-semibold text-[#0B1E3D]">
                    03. Employee Behavioral Factors
                  </h3>
                  <p className="text-xs text-slate-500">
                    Observable workplace behaviors and team dynamics (operational assessment, non-clinical)
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
                {report.employeeBehavioralFactors.map((bf, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <h4 className="text-sm font-semibold text-[#0B1E3D]">
                      {bf.factor}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      <span className="font-medium text-slate-800">Observed Pattern: </span>
                      {bf.observablePattern}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      <span className="font-medium text-slate-800">Team Impact: </span>
                      {bf.workplaceImpact}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 2: Relevant Organizational Behavior Theories */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-display text-base font-semibold text-[#0B1E3D] flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#1D4ED8]" />
                  <span>04. Relevant Organizational Behavior Theories</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Only theories directly substantiated by the scenario details are applied below
                </p>
              </div>
              <span className="font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                {report.obTheoriesApplied.length} Applied
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {report.obTheoriesApplied.map((theory, idx) => (
                <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <h4 className="font-display text-sm font-semibold text-[#1D4ED8]">
                    {theory.theoryName}
                  </h4>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-slate-500">
                        Why It Applies
                      </p>
                      <p className="text-slate-700 leading-relaxed">
                        {theory.relevanceReason}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-slate-500">
                        Application to This Case
                      </p>
                      <p className="text-slate-700 leading-relaxed">
                        {theory.caseApplication}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {report.obTheoriesOmitted && report.obTheoriesOmitted.length > 0 && (
              <div className="pt-4 border-t border-slate-200 space-y-2">
                <p className="text-xs font-medium text-slate-500">
                  Frameworks Evaluated as Secondary / Not Prioritized
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5">
                  {report.obTheoriesOmitted.map((omitted, idx) => (
                    <p key={idx} className="text-xs text-slate-500 leading-relaxed">
                      <span className="font-medium text-slate-700">
                        {omitted.theoryName}:{' '}
                      </span>
                      {omitted.reasonOmitted}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* SECTION 3: Potential Organizational Consequences */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="font-display text-base font-semibold text-[#0B1E3D] flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <span>05. Potential Organizational Consequences</span>
              </h3>
              <p className="text-xs text-slate-500">
                {report.potentialOrganizationalConsequences.scopeNote}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-1">
              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-slate-700">
                  Short-Term Operational Risks (1–4 Weeks)
                </h4>
                <ul className="space-y-2">
                  {report.potentialOrganizationalConsequences.shortTermRisks.map(
                    (risk, idx) => (
                      <li
                        key={idx}
                        className="text-sm text-slate-700 leading-relaxed flex items-start gap-2.5"
                      >
                        <span className="font-mono text-xs text-amber-700 pt-0.5 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{risk}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>

              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-slate-700">
                  Long-Term Organizational Risks (1–6 Months)
                </h4>
                <ul className="space-y-2">
                  {report.potentialOrganizationalConsequences.longTermRisks.map(
                    (risk, idx) => (
                      <li
                        key={idx}
                        className="text-sm text-slate-700 leading-relaxed flex items-start gap-2.5"
                      >
                        <span className="font-mono text-xs text-red-700 pt-0.5 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{risk}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            </div>
          </section>
        </>
      )}

      {/* SECTION 4: Management Recommendations & Action Plan */}
      {showActionPlan && (
        <>
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="space-y-1">
              <h3 className="font-display text-base font-semibold text-[#0B1E3D]">
                06. Management Recommendations
              </h3>
              <p className="text-xs text-slate-500">
                Five specific, practical interventions tailored to this department and team dynamic
              </p>
            </div>

            <div className="divide-y divide-slate-100">
              {report.managementRecommendations.slice(0, 5).map((rec, idx) => {
                const priorityClass =
                  rec.priority === 'Immediate'
                    ? 'text-[#1D4ED8]'
                    : rec.priority === 'Near-Term'
                      ? 'text-sky-700'
                      : 'text-slate-600';

                return (
                  <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[#0B1E3D]">
                        <span className="font-mono text-xs text-[#1D4ED8] mr-2 tabular-nums">
                          0{idx + 1}.
                        </span>
                        {rec.title}
                      </h4>
                      <span className={`text-xs font-medium ${priorityClass}`}>
                        {rec.priority}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {rec.recommendation}
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      <span className="font-medium text-slate-700">OB Rationale: </span>
                      {rec.rationale}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Action Plan Table */}
          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="space-y-1">
                <h3 className="font-display text-base font-semibold text-[#0B1E3D] flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-[#1D4ED8]" />
                  <span>07. Management Action Plan</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Expected outcomes and success measurements represent targets to track—not measured results
                </p>
              </div>
              <span className="font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                {report.actionPlan.length} Action Items
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[12px] font-medium text-slate-600">
                    <th className="py-3 px-6 min-w-[220px]">Action Required</th>
                    <th className="py-3 px-4 min-w-[140px]">Responsible Person</th>
                    <th className="py-3 px-4 min-w-[120px]">Suggested Timeline</th>
                    <th className="py-3 px-4 min-w-[200px]">Expected Outcome</th>
                    <th className="py-3 px-6 min-w-[200px]">Success Measurement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {report.actionPlan.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#EFF6FF]/40 align-top">
                      <td className="py-3.5 px-6 font-medium text-[#0B1E3D] leading-relaxed">
                        {row.actionRequired}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 leading-relaxed">
                        {row.responsiblePerson}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#1D4ED8] whitespace-nowrap">
                        {row.suggestedTimeline}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 leading-relaxed">
                        {row.expectedOutcome}
                      </td>
                      <td className="py-3.5 px-6 text-slate-600 leading-relaxed">
                        {row.successMeasurement}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* SECTION 5: Manager Conversation Coach */}
      {showCoach && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
            <div className="space-y-1">
              <h3 className="font-display text-base font-semibold text-[#0B1E3D] flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#1D4ED8]" />
                <span>08. Manager Conversation Coach</span>
              </h3>
              <p className="text-sm text-slate-600">
                {report.conversationCoach.objective}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyConversationScript}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-xs font-medium transition-colors whitespace-nowrap shrink-0 no-print"
            >
              {copiedScript ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Script Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Script</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Prep & Guardrails */}
            <div className="space-y-6">
              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-slate-700">
                  Pre-Meeting Preparation
                </h4>
                <ul className="space-y-2">
                  {report.conversationCoach.preparationChecklist.map((item, idx) => (
                    <li
                      key={idx}
                      className="text-xs sm:text-sm text-slate-600 leading-relaxed flex items-start gap-2"
                    >
                      <span className="font-mono text-xs text-[#1D4ED8] pt-0.5 tabular-nums">
                        {idx + 1}.
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-slate-100">
                <h4 className="text-xs font-semibold text-red-700">
                  Phrases to Avoid
                </h4>
                <ul className="space-y-2">
                  {report.conversationCoach.phrasesToAvoid.map((phrase, idx) => (
                    <li
                      key={idx}
                      className="text-xs sm:text-sm text-slate-600 leading-relaxed"
                    >
                      "{phrase}"
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right 2 Columns: Verbatim Script */}
            <div className="lg:col-span-2 space-y-5">
              <div className="rounded-lg bg-[#F8FAFC] border border-slate-200 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-[#1D4ED8]">
                  Step 1 — Opening Statement
                </p>
                <p className="text-sm text-[#0B1E3D] leading-relaxed">
                  "{report.conversationCoach.openingStatement}"
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#1D4ED8]">
                  Step 2 — Curiosity & Exploration Questions
                </p>
                <ul className="space-y-2">
                  {report.conversationCoach.explorationQuestions.map((q, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg bg-[#F8FAFC] border border-slate-200 px-4 py-2.5 text-sm text-slate-800 leading-relaxed"
                    >
                      "{q}"
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg bg-[#EFF6FF]/60 border border-sky-200 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-[#0B1E3D]">
                  Step 3 — Alignment & Role Clarity Script
                </p>
                <p className="text-sm text-[#0B1E3D] leading-relaxed">
                  "{report.conversationCoach.alignmentScript}"
                </p>
              </div>

              <div className="rounded-lg bg-[#F8FAFC] border border-slate-200 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-[#1D4ED8]">
                  Step 4 — Closing & Accountability Follow-Up
                </p>
                <p className="text-sm text-[#0B1E3D] leading-relaxed">
                  "{report.conversationCoach.closingAndNextSteps}"
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
