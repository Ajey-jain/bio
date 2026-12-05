import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../services/api';
import {
  REFERENCE_SEQUENCES,
  ReferenceSequenceOption,
  validateSequence,
  alignPairwise,
  createDemonstrationQuerySequence,
} from '../core/bio-computation';
import { AnalysisRecord } from '../types';
import {
  Dna,
  Upload,
  CheckCircle2,
  AlertCircle,
  GitCompare,
  Activity,
  Play,
  RotateCcw,
  RefreshCw,
  ExternalLink,
  Info,
} from 'lucide-react';

interface AnalysisPageProps {
  onAnalysisComplete: (record: AnalysisRecord) => void;
  preloadedSequence?: {
    sequence: string;
    sequenceName: string;
    referenceId: string;
    isDemonstration: boolean;
  } | null;
}

export const AnalysisPage: React.FC<AnalysisPageProps> = ({
  onAnalysisComplete,
  preloadedSequence,
}) => {
  // Step 1: Input & Reference Selection
  const [selectedRefId, setSelectedRefId] = useState<string>('hiv1_rt_hxb2');
  const [sequenceName, setSequenceName] = useState<string>('Clinical Isolate Query 01');
  const [rawSequence, setRawSequence] = useState<string>('');
  const [isDemonstration, setIsDemonstration] = useState<boolean>(false);

  // Execution state
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [stepLabel, setStepLabel] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Current reference object
  const currentRef = useMemo(() => {
    return REFERENCE_SEQUENCES.find((r) => r.id === selectedRefId) || REFERENCE_SEQUENCES[0];
  }, [selectedRefId]);

  // Step 2: Auto-calculate validation
  const validation = useMemo(() => {
    if (!rawSequence.trim()) return null;
    return validateSequence(rawSequence);
  }, [rawSequence]);

  // Step 3 & 4: Auto-calculate pairwise alignment & mutations preview when sequence is valid
  const alignmentPreview = useMemo(() => {
    if (!validation || !validation.isValid || !currentRef) return null;
    return alignPairwise(validation.cleanSequence, currentRef.sequence, currentRef);
  }, [validation, currentRef]);

  // Handle preloaded sequence from Dashboard demo button
  useEffect(() => {
    if (preloadedSequence) {
      setSelectedRefId(preloadedSequence.referenceId);
      setSequenceName(preloadedSequence.sequenceName);
      setRawSequence(preloadedSequence.sequence);
      setIsDemonstration(preloadedSequence.isDemonstration);
    } else if (!rawSequence) {
      loadHivDemoSample();
    }
  }, [preloadedSequence]);

  // Quick preset loaders
  const loadHivDemoSample = () => {
    const hivRef = REFERENCE_SEQUENCES.find((r) => r.id === 'hiv1_rt_hxb2')!;
    // Create realistic isolate harboring M184V (196 A->G), K103N (307 T->C), and a natural polymorphism (25 G->A)
    const demoSeq = createDemonstrationQuerySequence(hivRef.sequence, [
      { position: 196, alt: 'G' }, // M184V - Lamivudine / Emtricitabine resistance
      { position: 307, alt: 'C' }, // K103N - Efavirenz / Nevirapine resistance
      { position: 25, alt: 'A' },  // Natural polymorphism
      { position: 320, alt: 'G' }, // Accessory locus E138K
    ]);

    setSelectedRefId('hiv1_rt_hxb2');
    setSequenceName('HIV-1 Patient Isolate (HXB2 Background with M184V & K103N)');
    setRawSequence(demoSeq);
    setIsDemonstration(true);
    setErrorMessage(null);
  };

  const loadSarsDemoSample = () => {
    const sarsRef = REFERENCE_SEQUENCES.find((r) => r.id === 'sars_cov2_3clpro')!;
    // Create realistic Mpro isolate harboring E166V (166 G->T) and compensatory L50F (150 T->C)
    const demoSeq = createDemonstrationQuerySequence(sarsRef.sequence, [
      { position: 166, alt: 'T' }, // E166V - Nirmatrelvir catalytic S1 pocket escape
      { position: 150, alt: 'C' }, // L50F - Compensatory fitness restoration
      { position: 20, alt: 'C' },  // Natural polymorphism
    ]);

    setSelectedRefId('sars_cov2_3clpro');
    setSequenceName('SARS-CoV-2 Mpro Isolate (Nirmatrelvir E166V + L50F Escape)');
    setRawSequence(demoSeq);
    setIsDemonstration(true);
    setErrorMessage(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text.startsWith('>')) {
        const lines = text.split('\n');
        const header = lines[0].replace('>', '').trim();
        const seqOnly = lines.slice(1).join('').replace(/\s+/g, '');
        setSequenceName(header || file.name);
        setRawSequence(seqOnly);
      } else {
        setSequenceName(file.name);
        setRawSequence(text.trim());
      }
      setIsDemonstration(false);
      setErrorMessage(null);
    };
    reader.readAsText(file);
  };

  // Run Analysis Handler
  const handleRunAnalysis = async () => {
    if (!validation?.isValid) {
      setErrorMessage('Cannot proceed: Please provide a valid nucleotide sequence.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage(null);

    const stages = [
      '1. Validating sequence integrity and IUPAC composition...',
      '2. Executing Needleman-Wunsch pairwise alignment against reference...',
      '3. Indexing substitutions and mapping locus coordinates...',
      '4. Annotating evidence against curated resistance benchmarks...',
      '5. Evaluating genomic language model evolutionary constraint proxy (ΔLLR)...',
      '6. Formulating research interpretation and generating report...',
    ];

    try {
      for (let i = 0; i < stages.length; i++) {
        setCurrentStep(i + 1);
        setStepLabel(stages[i]);
        await new Promise((r) => setTimeout(r, 260));
      }

      const res = await api.runAnalysis({
        sequence: validation.cleanSequence,
        sequenceName,
        referenceId: selectedRefId,
        isDemonstration,
      });

      if (res.success && res.analysis) {
        onAnalysisComplete(res.analysis);
      } else {
        throw new Error('Analysis completed without returning a valid record.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Execution failed during sequence analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-800 pb-5">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-mono font-semibold text-cyan-400 uppercase">
            STEP-BY-STEP WORKBENCH · GENOME-X
          </span>
          {isDemonstration && (
            <span className="text-[10px] font-mono text-amber-400 bg-amber-950/70 px-2 py-0.5 rounded border border-amber-800/50">
              SIMULATED DEMONSTRATION SAMPLE
            </span>
          )}
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Viral Sequence Analysis & Mutation Identification
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
          Input an isolate viral sequence, perform pairwise alignment against curated reference genes, and identify mutations with confirmed or suspected antiviral resistance evidence.
        </p>
      </div>

      {/* STEP 1: Sequence Input */}
      <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded bg-cyan-950 border border-cyan-800/60 text-cyan-400 flex items-center justify-center font-mono text-xs font-bold">
              1
            </span>
            <div>
              <h2 className="text-sm font-semibold text-white">Sequence Input & Reference Selection</h2>
              <p className="text-xs text-slate-400">Paste nucleotides, upload FASTA, or load verified sample isolates</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadHivDemoSample}
              className="px-2.5 py-1 text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded border border-slate-700 transition-colors cursor-pointer"
            >
              Load Sample HIV-1 (RT)
            </button>
            <button
              type="button"
              onClick={loadSarsDemoSample}
              className="px-2.5 py-1 text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-blue-300 rounded border border-slate-700 transition-colors cursor-pointer"
            >
              Load Sample SARS-CoV-2 (Mpro)
            </button>
            <label className="px-2.5 py-1 text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded border border-slate-700 cursor-pointer flex items-center gap-1.5 transition-colors">
              <Upload className="w-3 h-3 text-slate-400" />
              Upload FASTA
              <input type="file" accept=".fasta,.fa,.fna,.txt" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>

        {/* Configuration row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">
              Sequence Sample Identifier
            </label>
            <input
              type="text"
              value={sequenceName}
              onChange={(e) => setSequenceName(e.target.value)}
              placeholder="e.g. Clinical Viral Isolate #104"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-sans"
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">
              Target Reference Gene (Baseline for Alignment)
            </label>
            <select
              value={selectedRefId}
              onChange={(e) => setSelectedRefId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-sans"
            >
              {REFERENCE_SEQUENCES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.sequence.length} bp)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Textarea */}
        <div>
          <label className="text-[11px] font-medium text-slate-400 block mb-1">
            Nucleotide Sequence Data (IUPAC: A, C, G, T, U)
          </label>
          <textarea
            rows={5}
            value={rawSequence}
            onChange={(e) => {
              setRawSequence(e.target.value);
              setIsDemonstration(false);
            }}
            placeholder="Paste raw nucleotide sequence here..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs font-mono text-cyan-200 focus:outline-none focus:border-cyan-500 tracking-wider resize-y uppercase"
          />
        </div>
      </div>

      {/* STEP 2: Sequence Validation */}
      <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded bg-cyan-950 border border-cyan-800/60 text-cyan-400 flex items-center justify-center font-mono text-xs font-bold">
            2
          </span>
          <div>
            <h2 className="text-sm font-semibold text-white">Sequence Validation & Composition</h2>
            <p className="text-xs text-slate-400">Automated structural verification of length, GC ratio, and base counts</p>
          </div>
        </div>

        {!validation ? (
          <div className="p-4 bg-slate-950 rounded-lg border border-slate-800 text-xs text-slate-500 text-center">
            Awaiting sequence input above to compute validation metrics.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
              <div className="flex items-center gap-6">
                <div>
                  <span className="text-slate-500 text-[10px] block font-sans">STATUS</span>
                  {validation.isValid ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" /> VALID {validation.sequenceType}
                    </span>
                  ) : (
                    <span className="text-rose-400 font-bold flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-rose-400" /> INVALID SEQUENCE
                    </span>
                  )}
                </div>

                <div>
                  <span className="text-slate-500 text-[10px] block font-sans">LENGTH</span>
                  <span className="text-white font-bold tabular-nums">{validation.length} bp</span>
                </div>

                <div>
                  <span className="text-slate-500 text-[10px] block font-sans">GC PERCENTAGE</span>
                  <span className="text-cyan-400 font-bold tabular-nums">{validation.gcContent}%</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                <span>A: <strong className="text-white">{validation.counts.A}</strong></span>
                <span>·</span>
                <span>C: <strong className="text-white">{validation.counts.C}</strong></span>
                <span>·</span>
                <span>G: <strong className="text-white">{validation.counts.G}</strong></span>
                <span>·</span>
                <span>
                  {validation.sequenceType === 'RNA' ? 'U' : 'T'}:{' '}
                  <strong className="text-white">
                    {validation.sequenceType === 'RNA' ? validation.counts.U : validation.counts.T}
                  </strong>
                </span>
              </div>
            </div>

            {/* Invalid Characters Warning */}
            {validation.invalidChars.length > 0 && (
              <div className="p-3 bg-rose-950/40 border border-rose-800/60 rounded-lg text-rose-300 text-xs space-y-1">
                <span className="font-semibold block flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400" /> Illegal Characters Detected:
                </span>
                <p className="text-[11px] text-rose-400 font-mono">
                  {validation.invalidChars
                    .slice(0, 10)
                    .map((c) => `'${c.char}' at position ${c.position}`)
                    .join(', ')}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* STEP 3 & 4: Reference Comparison & Mutation Identification */}
      <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded bg-cyan-950 border border-cyan-800/60 text-cyan-400 flex items-center justify-center font-mono text-xs font-bold">
              3
            </span>
            <div>
              <h2 className="text-sm font-semibold text-white">Reference Comparison & Pairwise Alignment</h2>
              <p className="text-xs text-slate-400">Needleman-Wunsch alignment against {currentRef.name}</p>
            </div>
          </div>

          {alignmentPreview && (
            <span className="text-xs font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
              {alignmentPreview.substitutions.length} MUTATION(S) DETECTED
            </span>
          )}
        </div>

        {!alignmentPreview ? (
          <div className="p-4 bg-slate-950 rounded-lg border border-slate-800 text-xs text-slate-500 text-center">
            Valid sequence required to perform pairwise alignment.
          </div>
        ) : (
          <div className="space-y-4">
            {/* Alignment Metrics Banner */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="p-3 bg-slate-950 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 block font-sans">SEQUENCE IDENTITY</span>
                <div className="text-lg font-bold text-cyan-400">{alignmentPreview.identityPercent}%</div>
                <span className="text-[10px] text-slate-500">{alignmentPreview.matches} matches</span>
              </div>

              <div className="p-3 bg-slate-950 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 block font-sans">REFERENCE COVERAGE</span>
                <div className="text-lg font-bold text-white">{alignmentPreview.coveragePercent}%</div>
                <span className="text-[10px] text-slate-500">{currentRef.sequence.length} bp reference</span>
              </div>

              <div className="p-3 bg-slate-950 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 block font-sans">SUBSTITUTIONS</span>
                <div className="text-lg font-bold text-amber-400">{alignmentPreview.substitutions.length}</div>
                <span className="text-[10px] text-slate-500">{alignmentPreview.mismatches} mismatches</span>
              </div>

              <div className="p-3 bg-slate-950 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 block font-sans">GAPS / INDELS</span>
                <div className="text-lg font-bold text-slate-300">{alignmentPreview.gaps}</div>
                <span className="text-[10px] text-slate-500">Insertions/deletions</span>
              </div>
            </div>

            {/* STEP 4: Identified Mutations Table */}
            <div className="pt-2">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-5 h-5 rounded bg-cyan-950 border border-cyan-800/60 text-cyan-400 flex items-center justify-center font-mono text-[11px] font-bold">
                  4
                </span>
                <h3 className="text-xs font-semibold text-slate-200">
                  Identified Mutations & Evidence Classification
                </h3>
              </div>

              {alignmentPreview.substitutions.length === 0 ? (
                <div className="p-4 bg-slate-950 rounded border border-slate-800 text-xs text-slate-400 text-center">
                  Zero substitutions detected. Submitted query is 100% identical to the reference sequence.
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-800 rounded-lg">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3 font-medium">MUTATION</th>
                        <th className="py-2.5 px-3 font-medium">POSITION</th>
                        <th className="py-2.5 px-3 font-medium">REF → ALT</th>
                        <th className="py-2.5 px-3 font-medium">EVIDENCE STATUS</th>
                        <th className="py-2.5 px-3 font-medium font-sans">SUPPORTING CITATION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
                      {alignmentPreview.substitutions.map((mut, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                          <td className="py-2.5 px-3 font-bold text-cyan-300">{mut.mutationName}</td>
                          <td className="py-2.5 px-3 text-slate-300">Pos {mut.position}</td>
                          <td className="py-2.5 px-3 text-slate-200">
                            {mut.refNucleotide} → {mut.altNucleotide}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-semibold font-sans ${
                                mut.evidenceClassification === 'CONFIRMED'
                                  ? 'bg-rose-950 text-rose-400 border border-rose-800/60'
                                  : mut.evidenceClassification === 'SUSPECTED'
                                  ? 'bg-amber-950 text-amber-400 border border-amber-800/60'
                                  : 'bg-slate-800 text-slate-400 border border-slate-700/50'
                              }`}
                            >
                              {mut.evidenceLabel}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-400 font-sans text-[11px] truncate max-w-xs">
                            {mut.supportingReference}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* STEP 5: Run Analysis Button */}
      <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded bg-cyan-950 border border-cyan-800/60 text-cyan-400 flex items-center justify-center font-mono text-xs font-bold">
              5
            </span>
            <div>
              <h2 className="text-sm font-semibold text-white">Execute Genomic Model Analysis</h2>
              <p className="text-xs text-slate-400">
                Run the computational pipeline and generate the research report
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={!validation?.isValid || isAnalyzing}
            onClick={handleRunAnalysis}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 text-slate-950 font-bold rounded-lg shadow-lg shadow-cyan-500/20 text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Processing Pipeline...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-slate-950" />
                RUN ANALYSIS & GENERATE REPORT
              </>
            )}
          </button>
        </div>

        {/* Loading Progress State */}
        {isAnalyzing && (
          <div className="p-4 bg-slate-950 border border-cyan-800/60 rounded-lg space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-cyan-400">
              <span>STAGE {currentStep} OF 6</span>
              <span>{Math.round((currentStep / 6) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-cyan-400 h-1.5 transition-all duration-300"
                style={{ width: `${(currentStep / 6) * 100}%` }}
              />
            </div>
            <p className="text-xs text-slate-300 font-mono">{stepLabel}</p>
          </div>
        )}

        {errorMessage && (
          <div className="p-3.5 bg-rose-950/50 border border-rose-800/80 rounded-lg text-rose-300 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block">Execution Error:</span>
              {errorMessage}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
