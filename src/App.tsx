import { useCallback, useEffect, useState } from 'react';
import { Menu, Play, Plus } from 'lucide-react';
import { Sidebar, type AppSection } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { AnalyzerView } from './components/AnalyzerView';
import { HistoryView } from './components/HistoryView';
import { TheoriesView } from './components/TheoriesView';
import {
  SAMPLE_CASE_DATA,
  type AnalysisReport,
  type AnalyzedCaseRecord,
  type ProblemCategory,
} from './types/analysis';
import { loadCaseHistory, saveCaseHistory } from './utils/storage';

const SECTION_LABELS: Record<AppSection, string> = {
  dashboard: 'Dashboard',
  analyzer: 'Problem Analyzer',
  history: 'Case History',
  theories: 'OB Frameworks',
};

export function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [cases, setCases] = useState<AnalyzedCaseRecord[]>(() =>
    loadCaseHistory()
  );
  const [activeRecord, setActiveRecord] = useState<AnalyzedCaseRecord | null>(
    null
  );

  // Analyzer Form State
  const [description, setDescription] = useState('');
  const [department, setDepartment] = useState<string>('Marketing');
  const [category, setCategory] =
    useState<ProblemCategory>('Employee Conflict');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    saveCaseHistory(cases);
  }, [cases]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const executeAnalysis = useCallback(
    async (payload: {
      description: string;
      department: string;
      category: ProblemCategory;
      isSampleCase: boolean;
    }) => {
      setErrorMessage(null);
      setIsAnalyzing(true);
      setActiveSection('analyzer');

      try {
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            description: payload.description,
            department: payload.department,
            category: payload.category,
          }),
        });

        let data: { report?: AnalysisReport; error?: string } = {};
        try {
          data = (await res.json()) as {
            report?: AnalysisReport;
            error?: string;
          };
        } catch {
          data = {};
        }

        if (!res.ok || !data.report) {
          throw new Error(
            data.error ||
              `Unable to analyze workplace problem (HTTP ${res.status}).`
          );
        }

        const newRecord: AnalyzedCaseRecord = {
          id:
            typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
              ? crypto.randomUUID()
              : `case_${Date.now()}`,
          createdAt: new Date().toISOString(),
          department: payload.department,
          category: payload.category,
          description: payload.description.trim(),
          isSampleCase: payload.isSampleCase,
          report: data.report,
        };

        setCases((prev) => [newRecord, ...prev]);
        setActiveRecord(newRecord);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Network error while contacting the analysis service.';
        setErrorMessage(msg);
      } finally {
        setIsAnalyzing(false);
      }
    },
    []
  );

  const handleAnalyzeForm = useCallback(() => {
    void executeAnalysis({
      description,
      department,
      category,
      isSampleCase: false,
    });
  }, [description, department, category, executeAnalysis]);

  const handleRunSampleCase = useCallback(() => {
    setDescription(SAMPLE_CASE_DATA.description);
    setDepartment(SAMPLE_CASE_DATA.department);
    setCategory(SAMPLE_CASE_DATA.category);
    setActiveRecord(null);
    void executeAnalysis({
      description: SAMPLE_CASE_DATA.description,
      department: SAMPLE_CASE_DATA.department,
      category: SAMPLE_CASE_DATA.category,
      isSampleCase: true,
    });
  }, [executeAnalysis]);

  const handleResetForm = useCallback(() => {
    setDescription('');
    setDepartment('Marketing');
    setCategory('Employee Conflict');
    setErrorMessage(null);
    setActiveRecord(null);
  }, []);

  const handleNewAnalysis = useCallback(() => {
    setDescription('');
    setDepartment('Marketing');
    setCategory('Employee Conflict');
    setErrorMessage(null);
    setActiveRecord(null);
    setActiveSection('analyzer');
  }, []);

  const handleSelectCase = useCallback((record: AnalyzedCaseRecord) => {
    setDescription(record.description);
    setDepartment(record.department);
    setCategory(record.category);
    setErrorMessage(null);
    setActiveRecord(record);
    setActiveSection('analyzer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleDeleteCase = useCallback((id: string) => {
    setCases((prev) => prev.filter((c) => c.id !== id));
    setActiveRecord((prev) => (prev && prev.id === id ? null : prev));
  }, []);

  const handleClearAllCases = useCallback(() => {
    setCases([]);
    setActiveRecord(null);
  }, []);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        totalCases={cases.length}
        isAnalyzing={isAnalyzing}
        onRunSampleCase={handleRunSampleCase}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-[#0B1E3D] hover:bg-slate-100 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 whitespace-nowrap hidden sm:inline">
                TeamMind AI
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-display font-semibold text-[#0B1E3D] truncate">
                {SECTION_LABELS[activeSection]}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={handleRunSampleCase}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-sky-200 bg-[#EFF6FF] hover:bg-[#DBEAFE] disabled:opacity-60 text-[#1E3A8A] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Sample Case'}</span>
            </button>
            <button
              type="button"
              onClick={handleNewAnalysis}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B1E3D] hover:bg-[#132E5B] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Analysis</span>
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {activeSection === 'dashboard' && (
            <DashboardView
              cases={cases}
              isAnalyzing={isAnalyzing}
              onOpenAnalyzer={() => setActiveSection('analyzer')}
              onRunSampleCase={handleRunSampleCase}
              onSelectCase={handleSelectCase}
              onDeleteCase={handleDeleteCase}
              onOpenHistory={() => setActiveSection('history')}
            />
          )}

          {activeSection === 'analyzer' && (
            <AnalyzerView
              description={description}
              department={department}
              category={category}
              onDescriptionChange={setDescription}
              onDepartmentChange={setDepartment}
              onCategoryChange={setCategory}
              onAnalyze={handleAnalyzeForm}
              onAnalyzeSample={handleRunSampleCase}
              onReset={handleResetForm}
              onNewAnalysis={handleNewAnalysis}
              isAnalyzing={isAnalyzing}
              errorMessage={errorMessage}
              onDismissError={() => setErrorMessage(null)}
              activeRecord={activeRecord}
            />
          )}

          {activeSection === 'history' && (
            <HistoryView
              cases={cases}
              isAnalyzing={isAnalyzing}
              onSelectCase={handleSelectCase}
              onDeleteCase={handleDeleteCase}
              onClearAll={handleClearAllCases}
              onOpenAnalyzer={handleNewAnalysis}
              onRunSampleCase={handleRunSampleCase}
            />
          )}

          {activeSection === 'theories' && (
            <TheoriesView onOpenAnalyzer={handleNewAnalysis} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
