import React from 'react';
import {
  AlertCircle,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  DEPARTMENTS,
  PROBLEM_CATEGORIES,
  SAMPLE_CASE_DATA,
  type AnalyzedCaseRecord,
  type ProblemCategory,
} from '../types/analysis';
import { AnalysisReportView } from './AnalysisReportView';

interface AnalyzerViewProps {
  description: string;
  department: string;
  category: ProblemCategory;
  onDescriptionChange: (val: string) => void;
  onDepartmentChange: (val: string) => void;
  onCategoryChange: (val: ProblemCategory) => void;
  onAnalyze: () => void;
  onAnalyzeSample: () => void;
  onReset: () => void;
  onNewAnalysis: () => void;
  isAnalyzing: boolean;
  errorMessage: string | null;
  onDismissError: () => void;
  activeRecord: AnalyzedCaseRecord | null;
}

export const AnalyzerView: React.FC<AnalyzerViewProps> = ({
  description,
  department,
  category,
  onDescriptionChange,
  onDepartmentChange,
  onCategoryChange,
  onAnalyze,
  onAnalyzeSample,
  onReset,
  onNewAnalysis,
  isAnalyzing,
  errorMessage,
  onDismissError,
  activeRecord,
}) => {
  const charCount = description.length;
  const trimmedLen = description.trim().length;
  const canSubmit = trimmedLen >= 15 && !isAnalyzing;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canSubmit) {
      onAnalyze();
    }
  };

  return (
    <div className="space-y-8">
      {/* Input Form & Sample Case Split */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <form
          onSubmit={handleFormSubmit}
          className="xl:col-span-2 rounded-xl border border-slate-200 bg-white p-6 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <h1 className="font-display text-lg font-bold text-[#0B1E3D]">
                Workplace Problem Analyzer
              </h1>
              <p className="text-xs text-slate-500">
                Describe the workplace issue, choose a department and category, and generate a structured Organizational Behavior analysis.
              </p>
            </div>
            <button
              type="button"
              onClick={onReset}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {/* Department Dropdown & Category Grid */}
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="department-select"
                  className="block text-xs font-semibold text-[#0B1E3D]"
                >
                  Department
                </label>
                <select
                  id="department-select"
                  value={department}
                  disabled={isAnalyzing}
                  onChange={(e) => onDepartmentChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-transparent"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#0B1E3D]">
                  Selected Category
                </span>
                <div className="px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-[#1D4ED8]">
                  {category}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#0B1E3D]">
                Workplace Problem Category
              </span>
              <div
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2"
                role="radiogroup"
                aria-label="Workplace problem category"
              >
                {PROBLEM_CATEGORIES.map((cat) => {
                  const selected = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={isAnalyzing}
                      onClick={() => onCategoryChange(cat)}
                      className={`px-3.5 py-2.5 rounded-lg border text-left text-xs font-medium transition-colors duration-150 whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                        selected
                          ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1E3A8A]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Problem Description */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="problem-description"
                  className="block text-xs font-semibold text-[#0B1E3D]"
                >
                  Workplace Problem Description
                </label>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {charCount} / 4000
                </span>
              </div>
              <textarea
                id="problem-description"
                rows={5}
                maxLength={4000}
                disabled={isAnalyzing}
                value={description}
                onChange={(e) => onDescriptionChange(e.target.value)}
                placeholder="Describe who is involved (by role), what observable friction or performance issues are occurring, how long it has persisted, and how it is affecting deadlines, morale, or team collaboration..."
                className="w-full px-3.5 py-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-transparent resize-y"
              />
              {trimmedLen > 0 && trimmedLen < 15 && (
                <p className="text-xs text-amber-700">
                  Please provide at least 15 characters for a meaningful Organizational Behavior analysis.
                </p>
              )}
            </div>
          </div>

          {/* Primary Submit Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              Analyzed securely via server-side Gemini AI. Avoid including personally identifiable employee names.
            </p>
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B1E3D] hover:bg-[#132E5B] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Analyzing Workplace Problem...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Analyze Workplace Problem</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Demonstration Case Panel */}
        <aside className="rounded-xl border border-sky-200 bg-[#EFF6FF]/65 p-6 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#1D4ED8]">
              Demonstration Case
            </p>
            <h2 className="font-display text-base font-bold text-[#0B1E3D]">
              Marketing Role Overlap & Team Disengagement
            </h2>
            <p className="text-xs text-slate-600">
              {SAMPLE_CASE_DATA.department} · {SAMPLE_CASE_DATA.category}
            </p>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed bg-white/80 rounded-lg border border-sky-100 p-4">
            "{SAMPLE_CASE_DATA.description}"
          </p>

          <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
            <p>
              Clicking the button below fills the scenario into the analyzer and runs a live Gemini AI evaluation across root causes, relevant OB theories, five recommendations, an action plan, and a coaching script.
            </p>
          </div>

          <button
            type="button"
            disabled={isAnalyzing}
            onClick={onAnalyzeSample}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1E3D]"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Running Live Analysis...</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                <span>Analyze Sample Case</span>
              </>
            )}
          </button>
        </aside>
      </section>

      {/* API Error Alert */}
      {errorMessage && (
        <section
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-red-900">
                Analysis Request Failed
              </p>
              <p className="text-xs sm:text-sm text-red-800 leading-relaxed">
                {errorMessage}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onAnalyze}
              disabled={!canSubmit}
              className="px-3.5 py-2 rounded-lg bg-red-700 hover:bg-red-800 disabled:opacity-50 text-white text-xs font-medium whitespace-nowrap"
            >
              Retry Analysis
            </button>
            <button
              type="button"
              onClick={onDismissError}
              className="px-3 py-2 rounded-lg border border-red-200 bg-white hover:bg-red-100/50 text-red-800 text-xs font-medium whitespace-nowrap"
            >
              Dismiss
            </button>
          </div>
        </section>
      )}

      {/* Loading Skeleton State */}
      {isAnalyzing && (
        <section
          aria-live="polite"
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-6"
        >
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 text-[#1D4ED8] animate-spin shrink-0" />
            <div className="space-y-0.5">
              <p className="font-display text-sm font-semibold text-[#0B1E3D]">
                Generating Organizational Behavior Assessment
              </p>
              <p className="text-xs text-slate-500">
                Evaluating root causes, matching relevant OB frameworks, building the 5-point management plan, and drafting the conversation script...
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
            <div className="h-24 rounded-lg bg-slate-100" />
            <div className="h-24 rounded-lg bg-slate-100" />
            <div className="h-24 rounded-lg bg-slate-100" />
          </div>
          <div className="h-44 rounded-lg bg-slate-100 animate-pulse" />
        </section>
      )}

      {/* Active Report Output */}
      {!isAnalyzing && activeRecord && (
        <AnalysisReportView
          record={activeRecord}
          onNewAnalysis={onNewAnalysis}
        />
      )}
    </div>
  );
};
