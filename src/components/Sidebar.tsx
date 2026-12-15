import React from 'react';
import {
  LayoutDashboard,
  Sparkles,
  History,
  BookOpen,
  Play,
  X,
} from 'lucide-react';

export type AppSection = 'dashboard' | 'analyzer' | 'history' | 'theories';

interface SidebarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  totalCases: number;
  isAnalyzing: boolean;
  onRunSampleCase: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onNavigate,
  totalCases,
  isAnalyzing,
  onRunSampleCase,
  mobileOpen,
  onCloseMobile,
}) => {
  const navItems: Array<{
    id: AppSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analyzer', label: 'Problem Analyzer', icon: Sparkles },
    { id: 'history', label: 'Case History', icon: History, count: totalCases },
    { id: 'theories', label: 'OB Frameworks', icon: BookOpen },
  ];

  const handleSelect = (id: AppSection) => {
    onNavigate(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B1E3D] text-slate-100 select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-md"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 border border-sky-400/30">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-sky-300"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3L4 7.5v9L12 21l8-4.5v-9L12 3z" />
              <path d="M12 12l8-4.5" />
              <path d="M12 12v9" />
              <path d="M12 12L4 7.5" />
            </svg>
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
            TeamMind AI
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                isActive
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-slate-300 hover:text-white hover:bg-white/8'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-sky-200' : 'text-slate-400'
                  }`}
                />
                <span className="whitespace-nowrap truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && (
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive ? 'text-sky-100' : 'text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sample Case Quick Action */}
      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-sky-200">
            Demonstration Scenario
          </p>
          <p className="text-xs leading-relaxed text-slate-300">
            Run a live AI analysis on a Marketing role-conflict case affecting morale and deadlines.
          </p>
        </div>
        <button
          type="button"
          disabled={isAnalyzing}
          onClick={() => {
            onCloseMobile();
            onRunSampleCase();
          }}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 font-medium text-xs transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        >
          <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
          <span>{isAnalyzing ? 'Analyzing Case...' : 'Analyze Sample Case'}</span>
        </button>

        <p className="text-[11px] leading-relaxed text-slate-400 pt-1">
          Operational HR guidance only. Does not provide clinical or psychological diagnoses.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 bg-[#0B1E3D]">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
