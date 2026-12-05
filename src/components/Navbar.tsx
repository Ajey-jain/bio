import React from 'react';

export type PageId = 'dashboard' | 'sequence-analysis' | 'results-report';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  hasActiveAnalysis: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  hasActiveAnalysis,
}) => {
  return (
    <header className="sticky top-0 z-50 bg-[#07090e]/95 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16">
          {/* Zone 1: Single text element wordmark */}
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 group focus:outline-none cursor-pointer"
            aria-label="GENOME-X Dashboard"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-mono font-bold text-slate-950 text-sm shadow-sm shadow-cyan-500/20">
              GX
            </div>
            <span className="text-lg font-bold tracking-tight text-white group-hover:text-cyan-400 transition-colors">
              GENOME-X
            </span>
          </button>

          {/* Zone 2: Three concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium" aria-label="Main Navigation">
            <button
              onClick={() => onNavigate('dashboard')}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 relative cursor-pointer ${
                activePage === 'dashboard'
                  ? 'text-cyan-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Dashboard
              {activePage === 'dashboard' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400 rounded-full" />
              )}
            </button>

            <button
              onClick={() => onNavigate('sequence-analysis')}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 relative cursor-pointer ${
                activePage === 'sequence-analysis'
                  ? 'text-cyan-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sequence Analysis
              {activePage === 'sequence-analysis' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400 rounded-full" />
              )}
            </button>

            <button
              onClick={() => onNavigate('results-report')}
              disabled={!hasActiveAnalysis}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 relative ${
                !hasActiveAnalysis
                  ? 'text-slate-600 cursor-not-allowed'
                  : activePage === 'results-report'
                  ? 'text-cyan-400 font-semibold cursor-pointer'
                  : 'text-slate-400 hover:text-slate-200 cursor-pointer'
              }`}
              title={!hasActiveAnalysis ? 'Run an analysis to view results' : undefined}
            >
              Results & Report
              {activePage === 'results-report' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400 rounded-full" />
              )}
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('sequence-analysis')}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm shadow-cyan-400/20 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start New Analysis
            </button>
          </div>
        </div>

        {/* Mobile nav row */}
        <div className="flex md:hidden overflow-x-auto py-2 gap-4 border-t border-slate-800/80 text-xs font-medium no-scrollbar">
          <button
            onClick={() => onNavigate('dashboard')}
            className={`whitespace-nowrap px-2.5 py-1 rounded cursor-pointer ${
              activePage === 'dashboard' ? 'bg-cyan-500/10 text-cyan-400 font-semibold' : 'text-slate-400'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => onNavigate('sequence-analysis')}
            className={`whitespace-nowrap px-2.5 py-1 rounded cursor-pointer ${
              activePage === 'sequence-analysis' ? 'bg-cyan-500/10 text-cyan-400 font-semibold' : 'text-slate-400'
            }`}
          >
            Sequence Analysis
          </button>
          <button
            onClick={() => onNavigate('results-report')}
            disabled={!hasActiveAnalysis}
            className={`whitespace-nowrap px-2.5 py-1 rounded ${
              !hasActiveAnalysis
                ? 'text-slate-600'
                : activePage === 'results-report'
                ? 'bg-cyan-500/10 text-cyan-400 font-semibold cursor-pointer'
                : 'text-slate-400 cursor-pointer'
            }`}
          >
            Results & Report
          </button>
        </div>
      </div>
    </header>
  );
};
