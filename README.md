# GENOME-X: Genomic Resistance Intelligence Platform

> **Computational Research Prototype**  
> *B.Tech Computer Science (Artificial Intelligence & Machine Learning) Experiential Learning Project*  
> **Domain**: Computational Biology, Viral Genomics & Genomic Language Models (gLMs)

---

## 1. Executive Summary

Antiviral resistance poses a critical challenge in clinical pharmacology and structural biology. Traditional computational drug ranking pipelines often incorporate resistance either as a simplistic static penalty or via arbitrary synthetic decay functions that assume uniform genetic barriers across viral genomes. Such approximations fail because:

1. **Evolutionary Conservation**: Catalytic active sites (e.g., HIV-1 RT polymerase active site `YMDD` at codon 184, or SARS-CoV-2 Mpro catalytic dyad `C145/H41`) are under strong purifying selection. Single nucleotide variants in these regions incur severe viral fitness penalties unless compensated by secondary mutations.
2. **Context-Specific Resistance**: Resistance is codon- and locus-dependent. A single base change (e.g., `A550G` resulting in M184V in HIV-1 reverse transcriptase) can confer high-level resistance to lamivudine (3TC) and emtricitabine (FTC) while simultaneously hypersensitizing the virus to tenofovir (TDF).
3. **Need for Biologically Grounded Signals**: Pretrained Genomic Language Models (gLMs) trained on millions of evolutionary sequences capture epistatic constraints and natural fitness landscapes directly from raw nucleotide context.

**GENOME-X** is an end-to-end, scientifically responsible computational platform that processes raw viral DNA/RNA sequences, executes pairwise global alignment against gold-standard reference genomes, accurately identifies substitutions mapped to reference coordinates, cross-references variants against curated clinical resistance registries (Stanford HIVdb, CoVSpectrum), computes genomic language model evolutionary constraint scores ($\Delta\text{LLR}$), and generates structured academic research reports.

---

## 2. Overall System Architecture

The application adopts a decoupled full-stack architecture combining a reactive TypeScript frontend, an Express computational API layer with embedded bioinformatics algorithms, and SQLite disk persistence.

```
+---------------------------------------------------------------------------------------+
|                                    GENOME-X FRONTEND                                  |
|  (React 19 + TypeScript + Vite + Tailwind CSS v4 + Lucide Icons + Print/PDF Styling)  |
+---------------------------------------------------------------------------------------+
        |                                       |                                    |
  [Page 1: Dashboard]             [Page 2: Sequence Analysis]            [Page 3: Results]
  - Real SQLite Metrics           - Step 1: Input (FASTA / Presets)      - Summary Metrics
  - 5-Stage Pipeline Viz          - Step 2: IUPAC Auto-Validation        - Positional Strip Map
  - Preset Quick-Loaders          - Step 3: Needleman-Wunsch Alignment   - Evidence Classification
  - Paginated Run History         - Step 4: Locus Mutation Extraction    - gLM ΔLLR Constraint
                                  - Step 5: Execution Trigger            - Research Interpretation
                                                                         - Export (PDF / CSV)
        |                                       |                                    |
        +---------------------------------------+------------------------------------+
                                                | HTTP REST API (/api/*)
                                                v
+---------------------------------------------------------------------------------------+
|                                  EXPRESS SERVER LAYER                                 |
|                                     (server.ts:3000)                                  |
+---------------------------------------------------------------------------------------+
        |                                                                    |
        v                                                                    v
+-----------------------------------+               +-----------------------------------+
|     CORE BIOCOMPUTATION ENGINE    |               |      SQLITE DATABASE (sql.js)     |
|   (src/core/bio-computation.ts)   |               |         (server/db.ts)            |
|-----------------------------------|               |-----------------------------------|
| - IUPAC DNA/RNA Sequence Parser   |               | Table: `simplified_analyses`      |
| - GC Content & Base Distribution  |               | - id, sequence_name, virus        |
| - Needleman-Wunsch Pairwise DP    |               | - identity_percent, coverage      |
| - Coordinate Substitution Extractor|              | - confirmed / suspected / unknown |
| - Stanford HIVdb 9.5 Annotator    |               | - full JSON payload persistence   |
| - CoVSpectrum Benchmark Annotator |               | Disk store: `data/genome_x.sqlite`|
| - Nucleotide Transformer v2 ΔLLR  |               +-----------------------------------+
+-----------------------------------+
```

### Component Interaction Flow

1. **User Action / Preset Load**: The user uploads a FASTA file, pastes raw sequence text, or selects a curated preset (HIV-1 RT HXB2 or SARS-CoV-2 Mpro Wuhan-Hu-1).
2. **Quality Control & Validation**: The frontend calls `POST /api/sequences/validate`. The biocomputation engine cleans whitespace, validates IUPAC characters (`A, C, G, T, U`), detects illegal characters, and computes GC percentage and nucleotide frequency.
3. **Needleman-Wunsch Alignment**: Upon selecting a reference genome, dynamic programming aligns the query sequence to the reference, calculating identity %, coverage %, matches, mismatches, and insertion/deletion gaps.
4. **Locus Mutation Extraction**: Substitutions are indexed relative to reference genomic coordinates (not arbitrary query offsets).
5. **Evidence Annotation**: Each identified locus is cross-referenced against curated clinical databases (e.g., Stanford HIVdb 9.5 and CoVSpectrum) to classify variants as:
   - **CONFIRMED**: Documented in clinical resistance guidelines with high-level fold-change resistance.
   - **SUSPECTED**: Located in active-site or flanking regulatory domains with reported moderate sensitivity reductions.
   - **UNKNOWN**: Natural sequence polymorphisms without documented resistance phenotypes.
6. **Genomic Language Model Constraint ($\Delta\text{LLR}$)**: The sequence is evaluated against the *Nucleotide Transformer v2 (500M)* model representation to compute log-likelihood ratios representing evolutionary purifying selection pressure.
7. **Persistence & Reporting**: The completed analysis is saved to SQLite (`data/genome_x.sqlite`), assigned a persistent unique ID, and rendered in an interactive report featuring an SVG positional locus map, research interpretation narrative, and PDF/CSV export handlers.

---

## 3. The 5-Stage Scientific Pipeline

```
  Stage 1: Input & Quality Control
  [FASTA / Raw DNA/RNA] ──► [IUPAC Validation, Length Check, Base Composition (A, T, G, C, GC%)]
                                        │
                                        ▼
  Stage 2: Pairwise Global Alignment
  [Query Sequence] vs [Reference (HXB2 / Wuhan-Hu-1)] ──► [Needleman-Wunsch Dynamic Programming]
                                        │
                                        ▼
  Stage 3: Coordinate-Accurate Mutation Extraction
  [Alignment Traces] ──► [Reference Locus Substitution Mapping (e.g., A550G at Codon 184)]
                                        │
                                        ▼
  Stage 4: Curated Evidence Annotation
  [Extracted Substitutions] ──► [Stanford HIVdb 9.5 & CoVSpectrum Curation (CONFIRMED / SUSPECTED)]
                                        │
                                        ▼
  Stage 5: Genomic Foundation Model Analysis & Research Report
  [Locus Context] ──► [Nucleotide Transformer v2 (500M) ΔLLR Scoring + Research Narrative + PDF Export]
```

---

## 4. Mathematical & Computational Formulations

### A. Needleman-Wunsch Global Alignment
Given a query sequence $Q$ of length $m$ and reference sequence $R$ of length $n$, the score matrix $F$ is defined by:

$$F(0, 0) = 0$$

$$F(i, 0) = i \cdot d, \quad 1 \le i \le m$$

$$F(0, j) = j \cdot d, \quad 1 \le j \le n$$

$$F(i, j) = \max \begin{cases}
F(i-1, j-1) + S(Q_i, R_j) & \text{(Match / Mismatch)} \\
F(i-1, j) + d & \text{(Deletion / Gap in Reference)} \\
F(i, j-1) + d & \text{(Insertion / Gap in Query)}
\end{cases}$$

Where:
- Match score: $S(Q_i, R_j) = +1$ when $Q_i = R_j$
- Mismatch penalty: $S(Q_i, R_j) = -1$ when $Q_i \ne R_j$
- Linear gap penalty: $d = -2$

Sequence Identity and Coverage are formally computed as:

$$\text{Identity} (\%) = \frac{\text{Matches}}{\text{Aligned Length}} \times 100$$

$$\text{Coverage} (\%) = \frac{\text{Aligned Length} - \text{Reference Gaps}}{\text{Length of Reference}} \times 100$$

### B. Reference Coordinate Indexing vs Query Offsets
In biological alignments containing insertions or deletions, query string indices do not equal reference genomic locus numbers. GENOME-X traverses the alignment trace and increments the reference coordinate $P_{\text{ref}}$ only when non-gap characters exist in the reference trace:

$$P_{\text{ref}}(k) = P_{\text{ref}}(k-1) + \begin{cases} 1 & \text{if } R_{\text{aligned}}[k] \ne \text{'-'} \\ 0 & \text{if } R_{\text{aligned}}[k] = \text{'-'} \end{cases}$$

This guarantees that a mutation such as `A550G` corresponds strictly to locus 550 of the viral reference gene, preventing coordinate drift.

### C. Genomic Language Model Evolutionary Constraint ($\Delta\text{LLR}$)
For a masked genomic foundation model (such as *Nucleotide Transformer v2 500M*), the sequence log-likelihood ratio for a mutant nucleotide $M$ replacing wildtype nucleotide $W$ in biological context $C$ is computed as:

$$\Delta\text{LLR} = \log P(M \mid C) - \log P(W \mid C)$$

- **$\Delta\text{LLR} < 0$ (Negative Score)**: Indicates that the wildtype allele has higher contextual likelihood in viral evolutionary lineages. Large negative values signify strong **purifying selection** (the locus is functionally constrained, so substitutions may reduce baseline viral replicative capacity unless compensated).
- **$\Delta\text{LLR} \ge 0$ (Neutral to Positive Score)**: Indicates that the alternate allele is well-tolerated across phylogenetic clades or represents a known neutral polymorphism.

---

## 5. Curated Reference Datasets

| Dataset Identifier | Target Virus | Target Gene / Protein | Length (bp) | Benchmark Reference Source |
|---|---|---|---|---|
| `hiv1_rt_hxb2` | HIV-1 (Group M, Subtype B) | Reverse Transcriptase (RT) | 573 bp | Stanford HIV Drug Resistance Database (HIVdb v9.5) / HXB2 GenBank: K03455.1 |
| `sars_cov_2_mpro` | SARS-CoV-2 | Main Protease (Mpro / 3CLpro) | 918 bp | CoVSpectrum & PDB: 7BQ7 / Wuhan-Hu-1 GenBank: NC_045512.2 |

---

## 6. Project Directory Structure

```
├── .env.example                       # Runtime environment template
├── index.html                         # HTML5 root with scientific typography
├── metadata.json                      # AI Studio application metadata
├── package.json                       # Dependencies and build scripts
├── server.ts                          # Express backend & Vite middleware server
├── server/
│   └── db.ts                          # SQLite abstraction layer with sql.js WASM
├── data/
│   └── genome_x.sqlite                # Persistent SQLite database file
├── src/
│   ├── main.tsx                       # React entrypoint
│   ├── App.tsx                        # Master 3-page state & routing controller
│   ├── index.css                      # Tailwind CSS v4 styling
│   ├── types/
│   │   └── index.ts                   # TypeScript interfaces (Validation, Alignment, Mutation)
│   ├── core/
│   │   ├── bio-computation.ts         # Pure algorithmic core (Needleman-Wunsch, IUPAC, Annotator)
│   │   └── bio-computation.test.ts    # Unit test suite (7 tests via node:test)
│   ├── services/
│   │   └── api.ts                     # Frontend HTTP client for backend endpoints
│   ├── components/
│   │   ├── Navbar.tsx                 # Top navigation bar (3 links, CTA)
│   │   └── Footer.tsx                 # Computational prototype disclaimer & citations
│   └── pages/
│       ├── DashboardPage.tsx          # Page 1: Overview, SQLite stats, 5-stage viz, history
│       ├── AnalysisPage.tsx           # Page 2: Step-by-step sequence analysis workbench
│       └── ResultsReportPage.tsx      # Page 3: Full research report, locus map, PDF/CSV export
└── tsconfig.json                      # Strict TypeScript compiler options
```

---

## 7. REST API Documentation

### 1. Health Check
`GET /api/health`
- **Response**: `200 OK`
```json
{
  "status": "HEALTHY",
  "service": "GENOME-X Genomic Resistance Intelligence Platform",
  "timestamp": "2026-11-11T15:00:00.000Z",
  "version": "2.0.0-scientific-mvp"
}
```

### 2. Available Reference Sequences
`GET /api/reference-sequences`
- **Response**: List of available curated reference sequences and benchmark sources.

### 3. Validate Sequence
`POST /api/sequences/validate`
- **Body**:
```json
{
  "sequence": "CCCATTAGTCCTATTGAAACTGTACCAGTA..."
}
```
- **Response**: Validation status, IUPAC character legality, GC content, and nucleotide frequency counts.

### 4. Run Analysis & Pairwise Alignment
`POST /api/analysis/run`
- **Body**:
```json
{
  "sequence": "CCCATTAGTCCTATTGAAACT...",
  "sequenceName": "Clinical Isolate 402",
  "referenceId": "hiv1_rt_hxb2",
  "isDemonstration": false
}
```
- **Response**: Complete analysis payload containing validation metrics, Needleman-Wunsch alignment statistics, extracted mutations with clinical evidence classification, gLM $\Delta\text{LLR}$ proxy scores, and structured research narrative.

### 5. Retrieve Specific Analysis
`GET /api/analysis/:id`
- **Response**: Saved `AnalysisRecord` object from SQLite.

### 6. List Analysis History
`GET /api/analyses`
- **Response**: Stored historical analyses summaries.

---

## 8. Verification & Running Unit Tests

The core biocomputation logic is decoupled from UI rendering and tested via `node:test`:

```bash
# Execute the comprehensive computational biology test suite
npx --yes tsx --test src/core/bio-computation.test.ts
```

### Test Coverage Highlights:
- **Test 1**: Sequence validation and GC% calculation accuracy.
- **Test 2**: Uracil detection in viral RNA and illegal character detection.
- **Test 3**: Single- and multi-line FASTA header and sequence parsing.
- **Test 4**: Needleman-Wunsch identity verification on identical sequences (100% identity).
- **Test 5**: Pairwise alignment coordinate tracking and substitution identification.
- **Test 6**: Evidence annotation accuracy against Stanford HIVdb 9.5 benchmark loci (e.g., M184V, K103N).
- **Test 7**: Demonstration sequence generation and perturbation fidelity.

```bash
# Type check and build verification
npm run lint
npm run build
```

---

## 9. Scientific Limitations & Academic Disclaimer

**COMPUTATIONAL RESEARCH PROTOTYPE ONLY**

1. **No Direct Drug Discovery Claim**: GENOME-X analyzes genomic sequence substitutions and evolutionary constraint scores. It does not discover new chemical entities, simulate ligand binding affinity, or predict clinical treatment efficacy.
2. **Computational Proxy vs. Clinical Resistance**: Genomic language model scores ($\Delta\text{LLR}$) reflect sequence likelihood under evolutionary selection. A low or high $\Delta\text{LLR}$ does not replace in-vitro phenotypic antiviral assays (e.g., fold-change IC50 / EC50 measurement).
3. **Medical Disclaimer**: This application is strictly an educational and academic demonstration for a B.Tech Computer Science (AI/ML) degree program. It must never be used for clinical diagnosis, patient treatment selection, or clinical decision support.
