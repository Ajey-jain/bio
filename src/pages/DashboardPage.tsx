import React from 'react';
import { PageId } from '../components/Navbar';
import { AnalysisSummary } from '../types';
import { REFERENCE_SEQUENCES } from '../core/bio-computation';
import {
  Dna,
  CheckCircle2,
  GitCompare,
  Activity,
  FileText,
  ArrowRight,
  Database,
  Calendar,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

interface DashboardPageProps {
  onNavigate: (page: PageId) => void;
  analyses: AnalysisSummary[];
  onSelectAnalysis: (analysisId: string) => void;
  onLoadDemonstration: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  analyses,
  onSelectAnalysis,
  onLoadDemonstration,
}) => {
  const totalRuns = analyses.length;
  const totalSequences = analyses.length;
  const totalMutations = analyses.reduce((acc, a) => acc + (a.mutationCount || 0), 0);
  const totalConfirmed = analyses.reduce((acc, a) => acc + (a.confirmedCount || 0), 0);

  const pipelineStages = [
    {
      step: '01',
      title: 'Viral Sequence',
      subtitle: 'Paste FASTA or raw sequence',
      icon: Dna,
    },
    {
      step: '02',
      title: 'Validation',
      subtitle: 'GC content & nucleotide count',
      icon: CheckCircle2,
    },
    {
      step: '03',
      title: 'Comparison',
      subtitle: 'Needleman-Wunsch alignment',
      icon: GitCompare,
    },
    {
      step: '04',
      title: 'Identification',
      subtitle: 'Locus substitution detection',
      icon: Activity,
    },
    {
      step: '05',
      title: 'Evidence & Report',
      subtitle: 'Literature curation & gLM analysis',
      icon: FileText,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono tracking-wider text-cyan-400 uppercase px-2.5 py-0.5 rounded bg-cyan-950/70 border border-cyan-800/60 font-semibold">
              COMPUTATIONAL RESEARCH PROTOTYPE
            </span>
            <span className="text-xs text-slate-500">·</span>
            <span className="text-xs text-slate-400">Bioinformatics & Genomic Machine Learning</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            GENOME-X
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            Genomic sequence analysis and language model pipeline for identifying viral mutations, annotating clinically confirmed antiviral resistance evidence, and evaluating evolutionary constraint.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            onClick={() => onNavigate('sequence-analysis')}
            className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm shadow-cyan-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            Start New Analysis <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onLoadDemonstration}
            className="px-4 py-2.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            Load Sample HIV-1 Demo
          </button>
        </div>
      </div>

      {/* Overview Metric Cards (Real Stored Data) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-4">
          <span className="text-[11px] font-medium text-slate-400 block mb-1">Total Analysis Runs</span>
          <div className="text-2xl font-bold font-mono text-white tabular-nums">{totalRuns}</div>
          <span className="text-[10px] text-slate-500 mt-1 block">Persisted in local database</span>
        </div>

        <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-4">
          <span className="text-[11px] font-medium text-slate-400 block mb-1">Sequences Analyzed</span>
          <div className="text-2xl font-bold font-mono text-cyan-400 tabular-nums">{totalSequences}</div>
          <span className="text-[10px] text-slate-500 mt-1 block">Pairwise aligned to reference</span>
        </div>

        <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-4">
          <span className="text-[11px] font-medium text-slate-400 block mb-1">Identified Substitutions</span>
          <div className="text-2xl font-bold font-mono text-blue-400 tabular-nums">{totalMutations}</div>
          <span className="text-[10px] text-slate-500 mt-1 block">
            {totalConfirmed} with confirmed resistance evidence
          </span>
        </div>

        <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-4">
          <span className="text-[11px] font-medium text-slate-400 block mb-1">Curated References</span>
          <div className="text-2xl font-bold font-mono text-purple-400 tabular-nums">
            {REFERENCE_SEQUENCES.length}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Stanford HIVdb & CoVSpectrum</span>
        </div>
      </div>

      {/* Five-Stage Research Pipeline Visualization */}
      <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Five-Stage Research Pipeline</h2>
            <p className="text-xs text-slate-400">Structured workflow from raw nucleotide input to evidence annotation</p>
          </div>
          <span className="text-xs font-mono text-cyan-400 hidden sm:inline">END-TO-END WORKFLOW</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {pipelineStages.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.step}
                className="p-3.5 rounded-lg border border-slate-800/80 bg-slate-950/60 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-7 h-7 rounded bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 font-semibold">STAGE {stage.step}</span>
                  </div>
                  <h3 className="text-xs font-semibold text-slate-200">{stage.title}</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{stage.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two Column Grid: Available Reference Datasets & Recent Analysis History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Analysis History (2 Cols) */}
        <div className="lg:col-span-2 bg-[#0b0f19] border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">Recent Analysis Runs</h2>
              <p className="text-xs text-slate-400">Historical sequence alignment & annotation records</p>
            </div>
            {analyses.length > 0 && (
              <span className="text-xs font-mono text-slate-400">{analyses.length} stored</span>
            )}
          </div>

          {analyses.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-slate-800 rounded-lg p-6 space-y-3">
              <Dna className="w-8 h-8 text-slate-600 mx-auto" />
              <h3 className="text-sm font-medium text-slate-300">No Analysis History Stored</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Submit an isolate sequence in the Sequence Analysis workbench to identify substitutions and annotate resistance evidence.
              </p>
              <button
                onClick={() => onNavigate('sequence-analysis')}
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg cursor-pointer"
              >
                Launch First Analysis
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-2.5 font-medium">SEQUENCE</th>
                    <th className="pb-2.5 font-medium">REFERENCE TARGET</th>
                    <th className="pb-2.5 font-medium text-center">SUBSTITUTIONS</th>
                    <th className="pb-2.5 font-medium text-center">CONFIRMED</th>
                    <th className="pb-2.5 font-medium text-center">IDENTITY</th>
                    <th className="pb-2.5 font-medium text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {analyses.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-3 font-sans text-white font-medium">
                        {a.sequenceName}
                        {a.isDemonstration && (
                          <span className="ml-1.5 text-[9px] font-mono text-amber-400 bg-amber-950/60 px-1 py-0.5 rounded border border-amber-800/40">
                            DEMO
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-slate-400 font-sans truncate max-w-[180px]">
                        {a.referenceName}
                      </td>
                      <td className="py-3 text-center text-slate-200 tabular-nums">
                        {a.mutationCount}
                      </td>
                      <td className="py-3 text-center tabular-nums">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            a.confirmedCount > 0
                              ? 'bg-rose-950 text-rose-400 border border-rose-800/50'
                              : 'text-slate-500'
                          }`}
                        >
                          {a.confirmedCount}
                        </span>
                      </td>
                      <td className="py-3 text-center text-cyan-400 tabular-nums">
                        {a.identityPercent}%
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => onSelectAnalysis(a.id)}
                          className="px-2.5 py-1 text-[11px] font-sans font-medium text-cyan-400 hover:text-cyan-300 hover:bg-cyan-950/50 rounded transition-colors inline-flex items-center gap-1 cursor-pointer"
                        >
                          View Report <ChevronRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Curated Reference Benchmarks (1 Col) */}
        <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Reference Datasets</h2>
            <Database className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Curated viral references with verified resistance positions catalogued from peer-reviewed databases:
          </p>

          <div className="space-y-3">
            {REFERENCE_SEQUENCES.map((ref) => (
              <div
                key={ref.id}
                className="p-3.5 rounded-lg border border-slate-800 bg-slate-950/50 space-y-2 text-xs"
              >
                <div className="font-semibold text-slate-200">{ref.name}</div>
                <div className="text-[11px] text-slate-400 leading-snug">{ref.description}</div>
                <div className="flex items-center justify-between text-[10px] font-mono text-cyan-400 pt-1 border-t border-slate-800/60">
                  <span>{ref.sequence.length} bp sequence</span>
                  <span>{ref.curatedMutations.length} curated loci</span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-lg text-xs text-slate-400 space-y-1">
            <div className="font-semibold text-slate-300">Scientific Responsibility:</div>
            <p className="text-[11px] leading-snug">
              Only catalogued loci supported by empirical citations (e.g., Stanford HIVdb 9.5) are tagged with confirmed resistance associations. All novel variants are explicitly classified as uncharacterized.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
