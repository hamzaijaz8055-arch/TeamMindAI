import React, { useMemo, useState } from 'react';
import {
  FileText,
  Play,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEPARTMENTS,
  PROBLEM_CATEGORIES,
  type AnalyzedCaseRecord,
  type ProblemCategory,
} from '../types/analysis';
import { formatShortDate } from '../utils/storage';

interface HistoryViewProps {
  cases: AnalyzedCaseRecord[];
  isAnalyzing: boolean;
  onSelectCase: (record: AnalyzedCaseRecord) => void;
  onDeleteCase: (id: string) => void;
  onClearAll: () => void;
  onOpenAnalyzer: () => void;
  onRunSampleCase: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  cases,
  isAnalyzing,
  onSelectCase,
  onDeleteCase,
  onClearAll,
  onOpenAnalyzer,
  onRunSampleCase,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ProblemCategory>('All');
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cases.filter((item) => {
      if (departmentFilter !== 'All' && item.department !== departmentFilter) {
        return false;
      }
      if (categoryFilter !== 'All' && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.report.caseTitle.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [cases, searchQuery, departmentFilter, categoryFilter]);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-lg font-bold text-[#0B1E3D]">
            Case Analysis History
          </h1>
          <p className="text-xs text-slate-500">
            Browse, filter, and reopen previously analyzed workplace reports stored locally in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenAnalyzer}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B1E3D] hover:bg-[#132E5B] text-white text-xs font-medium whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>New Analysis</span>
          </button>

          {cases.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-slate-600 text-xs font-medium transition-colors whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear History</span>
            </button>
          )}

          {cases.length > 0 && confirmClear && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-700 font-medium">
                Delete all {cases.length} cases?
              </span>
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-medium whitespace-nowrap"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, departments, descriptions..."
              aria-label="Search saved case history"
              className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              aria-label="Filter by department"
              className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'All' | ProblemCategory)
              }
              aria-label="Filter by category"
              className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              <option value="All">All Categories</option>
              {PROBLEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {cases.length === 0 ? (
          <div className="p-10 text-center space-y-4">
            <p className="text-sm font-medium text-slate-800">
              No saved analyses yet
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              Every completed workplace analysis is automatically saved here so HR teams can revisit recommendations, action plans, and coaching scripts.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenAnalyzer}
                className="px-4 py-2 rounded-lg bg-[#0B1E3D] hover:bg-[#132E5B] text-white text-xs font-medium whitespace-nowrap"
              >
                Analyze Workplace Problem
              </button>
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={onRunSampleCase}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] disabled:opacity-60 text-[#1D4ED8] text-xs font-medium whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Analyze Sample Case</span>
              </button>
            </div>
          </div>
        ) : filteredCases.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-800">
              No cases match your current filters
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setDepartmentFilter('All');
                setCategoryFilter('All');
              }}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[12px] font-medium text-slate-500">
                  <th className="py-2.5 px-6">Case Title & Context</th>
                  <th className="py-2.5 px-4">Department</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4">Theories Applied</th>
                  <th className="py-2.5 px-4 text-right">Date</th>
                  <th className="py-2.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredCases.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => onSelectCase(item)}
                    className="hover:bg-[#EFF6FF]/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-6 max-w-md">
                      <div className="font-medium text-[#0B1E3D] truncate">
                        {item.report.caseTitle}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {item.description}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                      {item.department}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                      {item.category}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-600 tabular-nums whitespace-nowrap">
                      {item.report.obTheoriesApplied.length}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 font-mono tabular-nums text-right whitespace-nowrap">
                      {formatShortDate(item.createdAt)}
                    </td>
                    <td
                      className="py-3.5 px-6 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectCase(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-50 text-xs font-medium text-[#0B1E3D]"
                        >
                          <FileText className="h-3 w-3" />
                          <span>View</span>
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
