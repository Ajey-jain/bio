import {
  SequenceValidationResult,
  AlignmentResult,
  IdentifiedMutation,
  ReferenceSequenceOption,
  EvidenceClassification,
} from '../core/bio-computation.ts';

export type {
  SequenceValidationResult,
  AlignmentResult,
  IdentifiedMutation,
  ReferenceSequenceOption,
  EvidenceClassification,
};

export interface ResearchInterpretation {
  detectedSummary: string;
  confirmedFindings: string[];
  suspectedFindings: string[];
  unknownFindings: string[];
  recommendedValidation: string;
}

export interface AnalysisRecord {
  id: string;
  sequenceName: string;
  virus: string;
  referenceId: string;
  referenceName: string;
  targetGene: string;
  validation: SequenceValidationResult;
  alignment: AlignmentResult;
  modelInfo: {
    name: string;
    architecture: string;
    inferenceMethod: string;
    outputScoreType: string;
    limitationNote: string;
  };
  interpretation: ResearchInterpretation;
  createdAt: string;
  isDemonstration: boolean;
}

export interface AnalysisSummary {
  id: string;
  sequenceName: string;
  virus: string;
  referenceName: string;
  mutationCount: number;
  confirmedCount: number;
  identityPercent: number;
  createdAt: string;
  isDemonstration: boolean;
}
