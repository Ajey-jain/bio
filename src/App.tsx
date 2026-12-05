import React, { useState, useEffect } from 'react';
import { Navbar, PageId } from './components/Navbar';
import { Footer } from './components/Footer';
import { DashboardPage } from './pages/DashboardPage';
import { AnalysisPage } from './pages/AnalysisPage';
import { ResultsReportPage } from './pages/ResultsReportPage';
import { api } from './services/api';
import { AnalysisRecord, AnalysisSummary } from './types';
import { REFERENCE_SEQUENCES, createDemonstrationQuerySequence } from './core/bio-computation';
import { AlertCircle } from 'lucide-react';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([]);
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisRecord | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Preloaded sequence state for quick demonstration trigger
  const [preloadedSequence, setPreloadedSequence] = useState<{
    sequence: string;
    sequenceName: string;
    referenceId: string;
    isDemonstration: boolean;
  } | null>(null);

  // Fetch initial analysis history
  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        const res = await api.getAnalyses();
        setAnalyses(res.analyses || []);

        if (res.analyses && res.analyses.length > 0) {
          const latest = await api.getAnalysisById(res.analyses[0].id);
          if (latest.analysis) {
            setCurrentAnalysis(latest.analysis);
          }
        }
      } catch (err: any) {
        console.error('Failed to load analysis history:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Handle selecting an analysis run from Dashboard
  const handleSelectAnalysis = async (id: string) => {
    try {
      setIsLoading(true);
      const res = await api.getAnalysisById(id);
      if (res.analysis) {
        setCurrentAnalysis(res.analysis);
        setActivePage('results-report');
      }
    } catch (err: any) {
      console.error(err);
      setError('Failed to load selected analysis report.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle analysis completion from Sequence Analysis page
  const handleAnalysisComplete = (record: AnalysisRecord) => {
    setCurrentAnalysis(record);
    // Refresh history
    api.getAnalyses().then((res) => {
      setAnalyses(res.analyses || []);
    });
    // Navigate straight to Results and Report
    setActivePage('results-report');
  };

  // One-click sample loader from Dashboard
  const handleLoadDemonstration = () => {
    const hivRef = REFERENCE_SEQUENCES.find((r) => r.id === 'hiv1_rt_hxb2')!;
    const demoSeq = createDemonstrationQuerySequence(hivRef.sequence, [
      { position: 196, alt: 'G' }, // M184V - Lamivudine / Emtricitabine resistance
      { position: 307, alt: 'C' }, // K103N - Efavirenz / Nevirapine resistance
      { position: 25, alt: 'A' },  // Natural polymorphism
      { position: 320, alt: 'G' }, // Accessory locus E138K
    ]);

    setPreloadedSequence({
      sequence: demoSeq,
      sequenceName: 'HIV-1 Patient Isolate (HXB2 Background with M184V & K103N)',
      referenceId: 'hiv1_rt_hxb2',
      isDemonstration: true,
    });
    setActivePage('sequence-analysis');
  };

  const handleStartNewAnalysis = () => {
    setPreloadedSequence(null);
    setActivePage('sequence-analysis');
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Three-Zone Top Bar Navbar */}
      <Navbar
        activePage={activePage}
        onNavigate={(page) => setActivePage(page)}
        hasActiveAnalysis={Boolean(currentAnalysis)}
      />

      {/* Main Viewport Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Page 1: Dashboard */}
        {activePage === 'dashboard' && (
          <DashboardPage
            onNavigate={(page) => setActivePage(page)}
            analyses={analyses}
            onSelectAnalysis={handleSelectAnalysis}
            onLoadDemonstration={handleLoadDemonstration}
          />
        )}

        {/* Page 2: Sequence Analysis */}
        {activePage === 'sequence-analysis' && (
          <AnalysisPage
            onAnalysisComplete={handleAnalysisComplete}
            preloadedSequence={preloadedSequence}
          />
        )}

        {/* Page 3: Results & Report */}
        {activePage === 'results-report' && (
          <ResultsReportPage
            analysis={currentAnalysis}
            onStartNewAnalysis={handleStartNewAnalysis}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
