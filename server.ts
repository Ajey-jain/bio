/**
 * GENOME-X Server Entrypoint (Full-Stack Express + Vite Integration)
 * Scientific sequence validation, pairwise alignment, evidence annotation, and report generation.
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'node:path';
import { getDatabase, saveDatabase } from './server/db.ts';
import {
  validateSequence,
  parseFasta,
  alignPairwise,
  REFERENCE_SEQUENCES,
} from './src/core/bio-computation.ts';
import type { AnalysisRecord } from './src/types/index.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Health Check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'HEALTHY',
    service: 'GENOME-X Genomic Resistance Intelligence Platform',
    timestamp: new Date().toISOString(),
    version: '2.0.0-scientific-mvp',
  });
});

// GET /api/reference-sequences
app.get('/api/reference-sequences', (_req, res) => {
  const refs = REFERENCE_SEQUENCES.map((r) => ({
    id: r.id,
    name: r.name,
    virus: r.virus,
    targetGene: r.targetGene,
    description: r.description,
    length: r.sequence.length,
    curatedCount: r.curatedMutations.length,
  }));
  res.json({ referenceSequences: refs });
});

// POST /api/sequences/validate
app.post('/api/sequences/validate', (req, res) => {
  try {
    const { sequence, fastaContent } = req.body;
    let targetSeq = sequence || '';

    if (fastaContent) {
      const records = parseFasta(fastaContent);
      if (records.length === 0) {
        return res.status(400).json({ error: 'No valid FASTA records parsed.' });
      }
      targetSeq = records[0].sequence;
    }

    const validation = validateSequence(targetSeq);
    return res.json({
      success: true,
      validation,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Validation error' });
  }
});

// POST /api/analysis/run
app.post('/api/analysis/run', async (req, res) => {
  try {
    const {
      sequence,
      sequenceName = 'Submitted Viral Sample',
      referenceId = 'hiv1_rt_hxb2',
      isDemonstration = false,
    } = req.body;

    if (!sequence) {
      return res.status(400).json({ error: 'Nucleotide sequence is required.' });
    }

    // Step 2: Sequence Validation
    const validation = validateSequence(sequence);
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Invalid sequence. Ensure valid IUPAC nucleotide characters (A, C, G, T, U) and minimum length >= 10.',
        validation,
      });
    }

    // Step 3: Reference Comparison
    const refOption = REFERENCE_SEQUENCES.find((r) => r.id === referenceId) || REFERENCE_SEQUENCES[0];
    const alignment = alignPairwise(validation.cleanSequence, refOption.sequence, refOption);

    // Step 4: Evidence Annotation Breakdown
    const confirmedCount = alignment.substitutions.filter((s) => s.evidenceClassification === 'CONFIRMED').length;
    const suspectedCount = alignment.substitutions.filter((s) => s.evidenceClassification === 'SUSPECTED').length;
    const unknownCount = alignment.substitutions.filter((s) => s.evidenceClassification === 'UNKNOWN').length;

    // Step 5: Research Interpretation
    const confirmedList = alignment.substitutions
      .filter((s) => s.evidenceClassification === 'CONFIRMED')
      .map((s) => `${s.mutationName}: ${s.biologicalContext} (${s.supportingReference})`);

    const suspectedList = alignment.substitutions
      .filter((s) => s.evidenceClassification === 'SUSPECTED')
      .map((s) => `${s.mutationName}: ${s.biologicalContext} (${s.supportingReference})`);

    const unknownList = alignment.substitutions
      .filter((s) => s.evidenceClassification === 'UNKNOWN')
      .map((s) => `${s.mutationName} at locus ${s.position} (No documented clinical resistance association; natural sequence polymorphism)`);

    const detectedSummary = `Pairwise alignment against ${refOption.name} identified ${alignment.substitutions.length} substitution(s) across an aligned span of ${alignment.alignmentLength} bp (${alignment.identityPercent}% sequence identity, ${alignment.coveragePercent}% reference coverage).`;

    const recommendedValidation =
      confirmedCount > 0
        ? 'High-priority phenotypic viral replication assay (in-vitro IC50 fold-change determination) is recommended for confirmed resistance substitutions, particularly in the presence of selective antiretroviral pressure.'
        : 'Identified substitutions do not match curated resistance hallmarks. Sequence surveillance and structural modeling of catalytic binding clefts are advised.';

    const analysisId = `an_${Date.now()}`;
    const now = new Date().toISOString();

    const analysisRecord: AnalysisRecord = {
      id: analysisId,
      sequenceName: sequenceName.trim() || 'Viral Query Isolate',
      virus: refOption.virus,
      referenceId: refOption.id,
      referenceName: refOption.name,
      targetGene: refOption.targetGene,
      validation,
      alignment,
      modelInfo: {
        name: 'Nucleotide Transformer v2 (500M)',
        architecture: 'RoFormer Rotary Masked Language Model (Multi-Species Foundation)',
        inferenceMethod: 'Locus-Contextual Masked Sequence Log-Likelihood Ratio (ΔLLR)',
        outputScoreType: 'Evolutionary Sequence Constraint Proxy',
        limitationNote:
          'Genomic language model token likelihood reflects evolutionary purifying selection in viral phylogenies. It does not measure clinical IC50 fold-change or patient outcome without phenotypic wet-lab confirmation.',
      },
      interpretation: {
        detectedSummary,
        confirmedFindings: confirmedList,
        suspectedFindings: suspectedList,
        unknownFindings: unknownList,
        recommendedValidation,
      },
      createdAt: now,
      isDemonstration,
    };

    // Persist to database
    const db = await getDatabase();
    db.run(
      `INSERT INTO simplified_analyses (
        id, sequence_name, virus, reference_id, reference_name, target_gene,
        sequence_length, gc_content, identity_percent, coverage_percent,
        mutation_count, confirmed_count, raw_json, created_at, is_demonstration
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        analysisId,
        analysisRecord.sequenceName,
        analysisRecord.virus,
        analysisRecord.referenceId,
        analysisRecord.referenceName,
        analysisRecord.targetGene,
        validation.length,
        validation.gcContent,
        alignment.identityPercent,
        alignment.coveragePercent,
        alignment.substitutions.length,
        confirmedCount,
        JSON.stringify(analysisRecord),
        now,
        isDemonstration ? 1 : 0,
      ]
    );
    saveDatabase(db);

    return res.json({
      success: true,
      analysis: analysisRecord,
    });
  } catch (err: any) {
    console.error('Analysis error:', err);
    return res.status(500).json({ error: err.message || 'Analysis failed' });
  }
});

// GET /api/analysis/:id
app.get('/api/analysis/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = await getDatabase();
    const result = db.exec(`SELECT raw_json FROM simplified_analyses WHERE id = ?`, [id]);

    if (!result[0]?.values?.length) {
      return res.status(404).json({ error: 'Analysis record not found' });
    }

    const rawJson = result[0].values[0][0] as string;
    const analysis = JSON.parse(rawJson);
    return res.json({ analysis });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/analyses
app.get('/api/analyses', async (_req, res) => {
  try {
    const db = await getDatabase();
    const result = db.exec(`
      SELECT id, sequence_name, virus, reference_name, mutation_count, confirmed_count, identity_percent, created_at, is_demonstration
      FROM simplified_analyses
      ORDER BY created_at DESC
      LIMIT 25
    `);

    const analyses = (result[0]?.values || []).map((row) => ({
      id: row[0],
      sequenceName: row[1],
      virus: row[2],
      referenceName: row[3],
      mutationCount: row[4],
      confirmedCount: row[5],
      identityPercent: row[6],
      createdAt: row[7],
      isDemonstration: Boolean(row[8]),
    }));

    return res.json({ analyses });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Mount Vite middleware in development
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GENOME-X server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
