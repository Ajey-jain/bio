import React, { useState } from 'react';
import { AnalysisRecord } from '../types';
import {
  FileText,
  Download,
  Dna,
  GitCompare,
  Activity,
  Cpu,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  ArrowLeft,
  Printer,
  ChevronRight,
  ShieldAlert,
  Info,
} from 'lucide-react';

interface ResultsReportPageProps {
  analysis: AnalysisRecord | null;
  onStartNewAnalysis: () => void;
}

export const ResultsReportPage: React.FC<ResultsReportPageProps> = ({
  analysis,
  onStartNewAnalysis,
}) => {
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  if (!analysis) {
    return (
      <div className="text-center py-24 bg-[#0b0f19] border border-slate-800 rounded-xl p-8 max-w-xl mx-auto space-y-4">
        <FileText className="w-12 h-12 text-slate-600 mx-auto" />
        <h2 className="text-lg font-bold text-white">No Active Analysis Report</h2>
        <p className="text-xs text-slate-400">
          Run a sequence analysis through the guided workbench to generate a complete research report.
        </p>
        <button
          onClick={onStartNewAnalysis}
          className="px-4 py-2 bg-cyan-400 text-slate-950 font-semibold text-xs rounded-lg cursor-pointer"
        >
          Open Sequence Analysis
        </button>
      </div>
    );
  }

  const {
    sequenceName,
    virus,
    referenceName,
    targetGene,
    validation,
    alignment,
    modelInfo,
    interpretation,
    createdAt,
    isDemonstration,
  } = analysis;

  const substitutions = alignment.substitutions || [];
  const confirmedCount = substitutions.filter((s) => s.evidenceClassification === 'CONFIRMED').length;
  const suspectedCount = substitutions.filter((s) => s.evidenceClassification === 'SUSPECTED').length;
  const unknownCount = substitutions.filter((s) => s.evidenceClassification === 'UNKNOWN').length;

  // CSV Export Handler
  const handleExportCsv = () => {
    const headers = [
      'MutationName',
      'Position',
      'ReferenceNucleotide',
      'AlternateNucleotide',
      'EvidenceClassification',
      'EvidenceLabel',
      'SupportingReference',
      'BiologicalContext',
      'GenomicModelScore_DeltaLLR',
    ];

    const rows = substitutions.map((s) => [
      s.mutationName,
      s.position,
      s.refNucleotide,
      s.altNucleotide,
      s.evidenceClassification,
      `"${s.evidenceLabel}"`,
      `"${s.supportingReference}"`,
      `"${s.biologicalContext.replace(/"/g, '""')}"`,
      s.genomicModelProxy?.scoreValue ?? 'N/A',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `GENOME_X_REPORT_${analysis.id}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();

    setDownloadNotice('CSV export generated successfully.');
    setTimeout(() => setDownloadNotice(null), 3500);
  };

  // PDF Print Handler
  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12 print:bg-white print:text-black">
      {/* Top Banner / Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800 print:hidden">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold text-cyan-400 uppercase">
              PAGE 03 · RESEARCH REPORT
            </span>
            {isDemonstration && (
              <span className="text-[10px] font-mono text-amber-400 bg-amber-950/70 px-2 py-0.5 rounded border border-amber-800/50">
                SIMULATED DEMONSTRATION DATA
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Antiviral Resistance Mutation & Evidence Report
          </h1>
          <p className="text-xs text-slate-400 mt-0.5 font-mono">
            Analysis ID: <span className="text-slate-200">{analysis.id}</span> · Completed: {new Date(createdAt).toLocaleString()}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handlePrintPdf}
            className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-slate-400" /> Print / Save PDF
          </button>
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" /> Export CSV
          </button>
          <button
            onClick={onStartNewAnalysis}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition-all cursor-pointer"
          >
            Start Another Analysis
          </button>
        </div>
      </div>

      {downloadNotice && (
        <div className="p-3 bg-cyan-950/60 border border-cyan-800/60 text-cyan-300 text-xs rounded-lg flex items-center gap-2 font-mono print:hidden">
          <CheckCircle2 className="w-4 h-4 text-cyan-400" />
          {downloadNotice}
        </div>
      )}

      {/* A. Sequence & Alignment Summary */}
      <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-5 space-y-4 print:border-black print:bg-white">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white print:text-black flex items-center gap-2">
            <Dna className="w-4 h-4 text-cyan-400" /> A. Sequence & Pairwise Alignment Summary
          </h2>
          <span className="text-xs font-mono text-slate-400 print:text-black">{virus}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3 bg-slate-950 rounded border border-slate-800 print:bg-slate-50 print:border-slate-300">
            <span className="text-[10px] text-slate-500 block font-sans">SAMPLE NAME</span>
            <div className="text-sm font-bold text-white truncate print:text-black">{sequenceName}</div>
            <span className="text-[10px] text-slate-400 font-sans">{targetGene}</span>
          </div>

          <div className="p-3 bg-slate-950 rounded border border-slate-800 print:bg-slate-50 print:border-slate-300">
            <span className="text-[10px] text-slate-500 block font-sans">LENGTH & GC CONTENT</span>
            <div className="text-sm font-bold text-cyan-400 tabular-nums print:text-black">
              {validation.length} bp · {validation.gcContent}% GC
            </div>
            <span className="text-[10px] text-slate-400 font-sans">Valid {validation.sequenceType}</span>
          </div>

          <div className="p-3 bg-slate-950 rounded border border-slate-800 print:bg-slate-50 print:border-slate-300">
            <span className="text-[10px] text-slate-500 block font-sans">ALIGNMENT IDENTITY</span>
            <div className="text-sm font-bold text-emerald-400 tabular-nums print:text-black">
              {alignment.identityPercent}%
            </div>
            <span className="text-[10px] text-slate-400 font-sans">{alignment.matches} exact matches</span>
          </div>

          <div className="p-3 bg-slate-950 rounded border border-slate-800 print:bg-slate-50 print:border-slate-300">
            <span className="text-[10px] text-slate-500 block font-sans">SUBSTITUTIONS DETECTED</span>
            <div className="text-sm font-bold text-amber-400 tabular-nums print:text-black">
              {substitutions.length}
            </div>
            <span className="text-[10px] text-slate-400 font-sans">
              {confirmedCount} confirmed · {suspectedCount} suspected
            </span>
          </div>
        </div>

        <div className="p-3 bg-slate-950 rounded border border-slate-800/80 text-xs text-slate-300 leading-relaxed font-sans print:bg-slate-50 print:border-slate-300 print:text-black">
          <span className="font-semibold text-slate-200 print:text-black">Alignment Baseline: </span>
          {referenceName}. Query sequence coverage is {alignment.coveragePercent}% across the target domain with {alignment.mismatches} mismatches and {alignment.gaps} gaps.
        </div>
      </div>

      {/* B. Mutation Results & Positional Map */}
      <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-5 space-y-4 print:border-black print:bg-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-white print:text-black flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" /> B. Identified Substitutions & Evidence Classification
          </h2>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> {confirmedCount} Confirmed
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> {suspectedCount} Suspected
            </span>
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500 inline-block" /> {unknownCount} Unknown
            </span>
          </div>
        </div>

        {/* Locus Positional Strip Visualization */}
        <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-800 space-y-2 print:border-slate-300 print:bg-slate-50">
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>Locus 1 bp</span>
            <span>Target Gene Locus Map ({validation.length} bp)</span>
            <span>Locus {validation.length} bp</span>
          </div>

          <div className="relative w-full h-4 bg-slate-900 rounded border border-slate-800 print:border-slate-400 overflow-hidden">
            {substitutions.map((mut, idx) => {
              const leftPercent = Math.min(100, Math.max(0, (mut.position / validation.length) * 100));
              const color =
                mut.evidenceClassification === 'CONFIRMED'
                  ? 'bg-rose-500'
                  : mut.evidenceClassification === 'SUSPECTED'
                  ? 'bg-amber-400'
                  : 'bg-cyan-400';

              return (
                <div
                  key={idx}
                  title={`${mut.mutationName} at position ${mut.position}`}
                  style={{ left: `${leftPercent}%` }}
                  className={`absolute top-0 bottom-0 w-1.5 -ml-0.5 ${color}`}
                />
              );
            })}
          </div>

          <p className="text-[10px] text-slate-500 font-sans">
            Vertical markers indicate exact substitution positions mapped along the viral coding sequence.
          </p>
        </div>

        {/* Clean Mutation Table */}
        <div className="overflow-x-auto border border-slate-800 rounded-lg print:border-slate-300">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 print:bg-slate-100 print:text-black">
              <tr>
                <th className="py-2.5 px-3 font-medium">MUTATION</th>
                <th className="py-2.5 px-3 font-medium">POSITION</th>
                <th className="py-2.5 px-3 font-medium">SUBSTITUTION</th>
                <th className="py-2.5 px-3 font-medium">EVIDENCE STATUS</th>
                <th className="py-2.5 px-3 font-medium font-sans">SUPPORTING CITATION & BIOLOGICAL CONTEXT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-950/40 print:bg-white print:divide-slate-200">
              {substitutions.map((mut, idx) => (
                <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                  <td className="py-3 px-3 font-bold text-cyan-300 print:text-black">{mut.mutationName}</td>
                  <td className="py-3 px-3 text-slate-300 print:text-black">Pos {mut.position}</td>
                  <td className="py-3 px-3 text-slate-200 print:text-black">
                    {mut.refNucleotide} → {mut.altNucleotide}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold font-sans ${
                        mut.evidenceClassification === 'CONFIRMED'
                          ? 'bg-rose-950 text-rose-400 border border-rose-800/60 print:bg-rose-100 print:text-rose-900'
                          : mut.evidenceClassification === 'SUSPECTED'
                          ? 'bg-amber-950 text-amber-400 border border-amber-800/60 print:bg-amber-100 print:text-amber-900'
                          : 'bg-slate-800 text-slate-300 border border-slate-700/50 print:bg-slate-100 print:text-slate-800'
                      }`}
                    >
                      {mut.evidenceLabel}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-300 font-sans text-xs">
                    <div className="font-medium text-slate-200 print:text-black">{mut.biologicalContext}</div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5 print:text-slate-600">
                      Ref: {mut.supportingReference}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* C. Genomic Language Model Analysis */}
      <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-5 space-y-4 print:border-black print:bg-white">
        <h2 className="text-sm font-semibold text-white print:text-black flex items-center gap-2">
          <Cpu className="w-4 h-4 text-purple-400" /> C. Genomic Language Model Analysis & Evolutionary Scoring
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-800 space-y-1.5 print:bg-slate-50 print:border-slate-300">
            <span className="text-[10px] text-slate-500 font-sans block">FOUNDATION MODEL</span>
            <div className="text-sm font-bold text-white print:text-black">{modelInfo.name}</div>
            <p className="text-[11px] text-slate-400 font-sans">{modelInfo.architecture}</p>
          </div>

          <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-800 space-y-1.5 print:bg-slate-50 print:border-slate-300">
            <span className="text-[10px] text-slate-500 font-sans block">INFERENCE METHODOLOGY</span>
            <div className="text-sm font-bold text-cyan-400 print:text-black">{modelInfo.inferenceMethod}</div>
            <p className="text-[11px] text-slate-400 font-sans">
              Evaluates masked token likelihood difference: ΔLLR = log P(mut | context) - log P(wt | context)
            </p>
          </div>
        </div>

        {/* Locus scores breakdown */}
        <div className="overflow-x-auto border border-slate-800 rounded-lg print:border-slate-300">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 print:bg-slate-100 print:text-black">
              <tr>
                <th className="py-2 px-3 font-medium">LOCUS</th>
                <th className="py-2 px-3 font-medium">SUBSTITUTION</th>
                <th className="py-2 px-3 font-medium">ΔLLR PROXY SCORE</th>
                <th className="py-2 px-3 font-medium font-sans">EVOLUTIONARY CONSTRAINT INTERPRETATION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-950/40 print:bg-white print:divide-slate-200">
              {substitutions.map((mut, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 px-3 text-cyan-300 font-bold print:text-black">{mut.mutationName}</td>
                  <td className="py-2.5 px-3 text-slate-300 print:text-black">
                    {mut.refNucleotide} → {mut.altNucleotide} (Pos {mut.position})
                  </td>
                  <td className="py-2.5 px-3 font-bold text-purple-300 tabular-nums print:text-black">
                    {mut.genomicModelProxy?.scoreValue?.toFixed(2) ?? 'N/A'}
                  </td>
                  <td className="py-2.5 px-3 text-slate-300 font-sans text-[11px] print:text-slate-800">
                    {mut.genomicModelProxy?.scoreValue && mut.genomicModelProxy.scoreValue < -2.0 ? (
                      <span className="text-amber-300 print:text-black">
                        High evolutionary constraint (unfavorable substitution in wildtype viral context; often observed under strong drug selective pressure).
                      </span>
                    ) : (
                      <span className="text-slate-400 print:text-black">
                        Moderate constraint; locus permits sequence variation with limited evolutionary fitness penalty.
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Scientific Honesty & Limitations */}
        <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg text-xs space-y-1 text-slate-300 print:bg-slate-50 print:border-slate-300 print:text-black">
          <div className="font-semibold text-cyan-400 flex items-center gap-1.5 font-sans print:text-black">
            <Info className="w-3.5 h-3.5 text-cyan-400" />
            Model Limitation & Boundary Note:
          </div>
          <p className="text-[11px] leading-relaxed text-slate-400 print:text-slate-800 font-sans">
            {modelInfo.limitationNote}
          </p>
        </div>
      </div>

      {/* D. Research Interpretation */}
      <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-5 space-y-4 print:border-black print:bg-white">
        <h2 className="text-sm font-semibold text-white print:text-black flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-400" /> D. Scientific Research Interpretation
        </h2>

        <div className="space-y-3 text-xs leading-relaxed font-sans">
          <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-800 print:bg-slate-50 print:border-slate-300">
            <span className="font-bold text-slate-200 block mb-1 print:text-black">1. Alignment & Detection Findings:</span>
            <p className="text-slate-300 print:text-slate-800">{interpretation.detectedSummary}</p>
          </div>

          <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-800 print:bg-slate-50 print:border-slate-300">
            <span className="font-bold text-rose-300 block mb-1 print:text-black">2. Confirmed Antiviral Resistance Findings:</span>
            {interpretation.confirmedFindings.length === 0 ? (
              <p className="text-slate-400">No established clinical resistance substitutions were catalogued in this sample.</p>
            ) : (
              <ul className="list-disc pl-5 space-y-1 text-slate-300 print:text-slate-800">
                {interpretation.confirmedFindings.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-800 print:bg-slate-50 print:border-slate-300">
            <span className="font-bold text-amber-300 block mb-1 print:text-black">3. Suspected or Accessory Variants:</span>
            {interpretation.suspectedFindings.length === 0 ? (
              <p className="text-slate-400">No secondary or accessory variants identified.</p>
            ) : (
              <ul className="list-disc pl-5 space-y-1 text-slate-300 print:text-slate-800">
                {interpretation.suspectedFindings.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-800 print:bg-slate-50 print:border-slate-300">
            <span className="font-bold text-cyan-300 block mb-1 print:text-black">4. Recommended Experimental Validation:</span>
            <p className="text-slate-300 print:text-slate-800">{interpretation.recommendedValidation}</p>
          </div>
        </div>
      </div>

      {/* Footer Navigation CTA */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-800 print:hidden">
        <button
          onClick={onStartNewAnalysis}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Sequence Input
        </button>

        <button
          onClick={onStartNewAnalysis}
          className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm cursor-pointer"
        >
          Start New Sequence Analysis
        </button>
      </div>
    </div>
  );
};
