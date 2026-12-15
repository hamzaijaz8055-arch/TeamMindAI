import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Play,
  Search,
  FileText,
  Trash2,
} from 'lucide-react';
import {
  OB_THEORIES,
  PROBLEM_CATEGORIES,
  SAMPLE_CASE_DATA,
  type AnalyzedCaseRecord,
  type ProblemCategory,
} from '../types/analysis';
import { formatShortDate } from '../utils/storage';

interface DashboardViewProps {
  cases: AnalyzedCaseRecord[];
  isAnalyzing: boolean;
  onOpenAnalyzer: () => void;
  onRunSampleCase: () => void;
  onSelectCase: (record: AnalyzedCaseRecord) => void;
  onDeleteCase: (id: string) => void;
  onOpenHistory: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  cases,
  isAnalyzing,
  onOpenAnalyzer,
  onRunSampleCase,
  onSelectCase,
  onDeleteCase,
  onOpenHistory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ProblemCategory>('All');

  const stats = useMemo(() => {
    const totalAnalyses = cases.length;
    const totalActions = cases.reduce(
      (sum, item) => sum + (item.report.actionPlan?.length ?? 0),
      0
    );

    const categoryCounts = new Map<ProblemCategory, number>();
    for (const cat of PROBLEM_CATEGORIES) {
      categoryCounts.set(cat, 0);
    }
    for (const item of cases) {
      categoryCounts.set(
        item.category,
        (categoryCounts.get(item.category) ?? 0) + 1
      );
    }

    let topCategory: string = '—';
    let topCategoryCount = 0;
    for (const [cat, count] of categoryCounts.entries()) {
      if (count > topCategoryCount) {
        topCategory = cat;
        topCategoryCount = count;
      }
    }

    const theoryCounts = new Map<string, number>();
    for (const theory of OB_THEORIES) {
      theoryCounts.set(theory, 0);
    }
    for (const item of cases) {
      for (const applied of item.report.obTheoriesApplied ?? []) {
        theoryCounts.set(
          applied.theoryName,
          (theoryCounts.get(applied.theoryName) ?? 0) + 1
        );
      }
    }

    const uniqueTheoriesUsed = Array.from(theoryCounts.values()).filter(
      (count) => count > 0
    ).length;

    return {
      totalAnalyses,
      totalActions,
      topCategory,
      uniqueTheoriesUsed,
      categoryDistribution: PROBLEM_CATEGORIES.map((cat) => ({
        name: cat,
        count: categoryCounts.get(cat) ?? 0,
      })),
      theoryDistribution: OB_THEORIES.map((theory) => ({
        name: theory,
        count: theoryCounts.get(theory) ?? 0,
      })),
    };
  }, [cases]);

  const filteredRecentCases = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return cases
      .filter((item) => {
        if (categoryFilter !== 'All' && item.category !== categoryFilter) {
          return false;
        }
        if (!query) return true;
        return (
          item.report.caseTitle.toLowerCase().includes(query) ||
          item.department.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query)
        );
      })
      .slice(0, 6);
  }, [cases, searchQuery, categoryFilter]);

  const maxCategoryCount = Math.max(
    1,
    ...stats.categoryDistribution.map((c) => c.count)
  );
  const maxTheoryCount = Math.max(
    1,
    ...stats.theoryDistribution.map((t) => t.count)
  );

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-[#1D4ED8]">
              Organizational Behavior Advisory Workspace
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1E3D] text-balance">
              Diagnose workplace challenges and build actionable leadership plans
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Analyze team conflicts, motivation drops, and communication breakdowns with Gemini AI grounded in proven Organizational Behavior frameworks—complete with structured action plans and manager conversation scripts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenAnalyzer}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1E3D] hover:bg-[#132E5B] text-white text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              <span>Open Problem Analyzer</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={onRunSampleCase}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-sky-200 bg-[#EFF6FF] hover:bg-[#DBEAFE] disabled:opacity-60 disabled:cursor-not-allowed text-[#1E3A8A] text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              <Play className="h-4 w-4 shrink-0 fill-current" />
              <span>{isAnalyzing ? 'Analyzing Sample...' : 'Analyze Sample Case'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section
        aria-label="Workspace overview metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1.5">
          <p className="text-xs font-medium text-slate-500">Total Analyses</p>
          <p className="font-mono text-2xl font-semibold text-[#0B1E3D] tabular-nums">
            {stats.totalAnalyses}
          </p>
          <p className="text-xs text-slate-500">
            Completed in this browser workspace
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1.5">
          <p className="text-xs font-medium text-slate-500">Action Steps Defined</p>
          <p className="font-mono text-2xl font-semibold text-[#0B1E3D] tabular-nums">
            {stats.totalActions}
          </p>
          <p className="text-xs text-slate-500">
            Structured owner & timeline items
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1.5">
          <p className="text-xs font-medium text-slate-500">Primary Category</p>
          <p className="font-display text-lg font-semibold text-[#0B1E3D] truncate pt-1">
            {stats.topCategory}
          </p>
          <p className="text-xs text-slate-500">
            Most frequent analyzed issue
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1.5">
          <p className="text-xs font-medium text-slate-500">OB Frameworks Applied</p>
          <p className="font-mono text-2xl font-semibold text-[#0B1E3D] tabular-nums">
            {stats.uniqueTheoriesUsed} / {OB_THEORIES.length}
          </p>
          <p className="text-xs text-slate-500">
            Selectively matched across cases
          </p>
        </div>
      </section>

      {/* Analytics Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div className="space-y-1 mb-5">
            <h2 className="font-display text-base font-semibold text-[#0B1E3D]">
              Analyses by Workplace Category
            </h2>
            <p className="text-xs text-slate-500">
              Distribution of saved cases across the six workplace challenge areas
            </p>
          </div>

          {cases.length === 0 ? (
            <div className="py-10 text-center space-y-3 border-t border-slate-100">
              <p className="text-sm text-slate-600">
                No case data recorded yet. Run an analysis or test the demonstration case to populate category analytics.
              </p>
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={onRunSampleCase}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-xs font-medium transition-colors"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Analyze Sample Case</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {stats.categoryDistribution.map((item) => {
                const widthPercent =
                  item.count === 0
                    ? 0
                    : Math.max(6, Math.round((item.count / maxCategoryCount) * 100));
                return (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 truncate pr-3">
                        {item.name}
                      </span>
                      <span className="font-mono text-slate-600 tabular-nums shrink-0">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded bg-[#EFF6FF] overflow-hidden">
                      <div
                        className="h-full rounded bg-[#1D4ED8] transition-all duration-300"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* OB Theories Frequency Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div className="space-y-1 mb-5">
            <h2 className="font-display text-base font-semibold text-[#0B1E3D]">
              Organizational Behavior Theories Applied
            </h2>
            <p className="text-xs text-slate-500">
              Frameworks selectively surfaced as relevant by Gemini AI across your cases
            </p>
          </div>

          {cases.length === 0 ? (
            <div className="py-10 text-center space-y-3 border-t border-slate-100">
              <p className="text-sm text-slate-600">
                Applied theory frequencies appear after your first completed analysis.
              </p>
              <button
                type="button"
                onClick={onOpenAnalyzer}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
              >
                <span>Describe a Workplace Issue</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {stats.theoryDistribution.map((item) => {
                const widthPercent =
                  item.count === 0
                    ? 0
                    : Math.max(6, Math.round((item.count / maxTheoryCount) * 100));
                return (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 truncate pr-3">
                        {item.name}
                      </span>
                      <span className="font-mono text-slate-600 tabular-nums shrink-0">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded bg-[#0284C7] transition-all duration-300"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Recent Cases Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-[#0B1E3D]">
              Recent Workplace Cases
            </h2>
            <p className="text-xs text-slate-500">
              Select any analyzed case to inspect root causes, action plans, and conversation scripts
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cases..."
                aria-label="Search recent cases"
                className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-transparent w-44 sm:w-52"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'All' | ProblemCategory)
              }
              aria-label="Filter recent cases by category"
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              <option value="All">All Categories</option>
              {PROBLEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {cases.length > 0 && (
              <button
                type="button"
                onClick={onOpenHistory}
                className="px-3 py-1.5 text-xs font-medium text-[#1D4ED8] hover:text-[#1E3A8A] whitespace-nowrap"
              >
                View All ({cases.length})
              </button>
            )}
          </div>
        </div>

        {cases.length === 0 ? (
          <div className="p-8 text-center space-y-5">
            <div className="mx-auto max-w-xl space-y-2">
              <p className="text-sm font-medium text-slate-900">
                No workplace analyses saved yet
              </p>
              <p className="text-xs text-slate-500 leading-relaxed">
                Start by entering a real team challenge in the Problem Analyzer, or run the Marketing demonstration case below to see TeamMind AI in action.
              </p>
            </div>

            <div className="mx-auto max-w-2xl rounded-lg border border-sky-200 bg-[#EFF6FF]/60 p-4 text-left space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0B1E3D]">
                  Demonstration Case Preview
                </span>
                <span className="text-xs text-slate-600">
                  {SAMPLE_CASE_DATA.department} · {SAMPLE_CASE_DATA.category}
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                "{SAMPLE_CASE_DATA.description}"
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={onRunSampleCase}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white text-xs font-medium transition-colors whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>{isAnalyzing ? 'Analyzing Sample Case...' : 'Analyze Sample Case'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenAnalyzer}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors whitespace-nowrap"
                >
                  <span>Enter Custom Case</span>
                </button>
              </div>
            </div>
          </div>
        ) : filteredRecentCases.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-medium text-slate-800">
              No matching cases found
            </p>
            <p className="text-xs text-slate-500">
              Try clearing your search query or switching the category filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[12px] font-medium text-slate-500">
                  <th className="py-2.5 px-6">Case Summary</th>
                  <th className="py-2.5 px-4">Department</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4">Severity</th>
                  <th className="py-2.5 px-4 text-right">Analyzed</th>
                  <th className="py-2.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRecentCases.map((item) => {
                  const severity = item.report.problemIdentification.severityLevel;
                  const severityClass =
                    severity === 'Critical'
                      ? 'text-red-700'
                      : severity === 'High'
                        ? 'text-amber-700'
                        : 'text-sky-700';

                  return (
                    <tr
                      key={item.id}
                      onClick={() => onSelectCase(item)}
                      className="hover:bg-[#EFF6FF]/50 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-6 max-w-md">
                        <div className="font-medium text-[#0B1E3D] truncate">
                          {item.report.caseTitle}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {item.description}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">
                        {item.department}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">
                        {item.category}
                      </td>
                      <td className={`py-3 px-4 text-xs font-medium whitespace-nowrap ${severityClass}`}>
                        {severity}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 font-mono tabular-nums text-right whitespace-nowrap">
                        {formatShortDate(item.createdAt)}
                      </td>
                      <td
                        className="py-3 px-6 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectCase(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-50 text-xs font-medium text-[#0B1E3D]"
                          >
                            <FileText className="h-3 w-3" />
                            <span>Open</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCase(item.id)}
                            aria-label={`Delete ${item.report.caseTitle}`}
                            className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
