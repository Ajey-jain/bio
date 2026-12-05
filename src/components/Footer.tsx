import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-slate-800/80 bg-[#07090e] text-slate-400 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Mandatory Research Prototype Warning */}
        <div className="flex items-start gap-3 p-3.5 rounded-lg bg-amber-950/20 border border-amber-900/40 text-amber-300 text-xs leading-relaxed">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <div>
            <span className="font-semibold text-amber-200">Computational Research Prototype: </span>
            This application is built for academic research and educational demonstration (B.Tech AIML Experiential Learning). Predictions are derived from algorithmic models and are not experimentally confirmed. They must not be used for clinical diagnosis, treatment selection, or medical decision-making.
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
          <div>
            <span>GENOME-X</span>
            <span className="mx-2">·</span>
            <span>Genomic Resistance Intelligence Platform</span>
            <span className="mx-2">·</span>
            <span className="font-mono">v1.0.0-academic</span>
          </div>
          <div>
            <span>Stanford HIVdb & GISAID Benchmark Compliant</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
