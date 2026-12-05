import {
  SequenceValidationResult,
  AnalysisRecord,
  AnalysisSummary,
  ReferenceSequenceOption,
} from '../types';

export const api = {
  async getHealth() {
    const res = await fetch('/api/health');
    return res.json();
  },

  async getReferenceSequences(): Promise<{ referenceSequences: Array<Omit<ReferenceSequenceOption, 'sequence' | 'curatedMutations'> & { length: number; curatedCount: number }> }> {
    const res = await fetch('/api/reference-sequences');
    if (!res.ok) throw new Error('Failed to fetch reference sequences');
    return res.json();
  },

  async validateSequence(payload: { sequence?: string; fastaContent?: string }): Promise<{ success: boolean; validation: SequenceValidationResult }> {
    const res = await fetch('/api/sequences/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to validate sequence');
    }
    return res.json();
  },

  async runAnalysis(payload: {
    sequence: string;
    sequenceName: string;
    referenceId: string;
    isDemonstration?: boolean;
  }): Promise<{ success: boolean; analysis: AnalysisRecord }> {
    const res = await fetch('/api/analysis/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Analysis failed');
    }
    return res.json();
  },

  async getAnalyses(): Promise<{ analyses: AnalysisSummary[] }> {
    const res = await fetch('/api/analyses');
    if (!res.ok) throw new Error('Failed to fetch analysis history');
    return res.json();
  },

  async getAnalysisById(id: string): Promise<{ analysis: AnalysisRecord }> {
    const res = await fetch(`/api/analysis/${id}`);
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to load analysis record');
    }
    return res.json();
  },
};
