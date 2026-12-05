import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateSequence,
  parseFasta,
  alignPairwise,
  annotateMutationEvidence,
  REFERENCE_SEQUENCES,
  createDemonstrationQuerySequence,
} from './bio-computation';

test('Sequence validation parses DNA and calculates exact GC content', () => {
  const dna = 'ATGCGATCGATCGATCGATC'; // length 20, G=5, C=5 => GC = 50%
  const result = validateSequence(dna);
  assert.equal(result.isValid, true);
  assert.equal(result.sequenceType, 'DNA');
  assert.equal(result.length, 20);
  assert.equal(result.gcContent, 50);
  assert.equal(result.invalidChars.length, 0);
});

test('Sequence validation detects RNA with Uracil and catches illegal symbols', () => {
  const rna = 'AUGCGAUCGAUCGAUCGAUC';
  const rnaResult = validateSequence(rna);
  assert.equal(rnaResult.isValid, true);
  assert.equal(rnaResult.sequenceType, 'RNA');

  const invalid = 'ATGCXYZ12ATGC';
  const invalidResult = validateSequence(invalid);
  assert.equal(invalidResult.isValid, false);
  assert.ok(invalidResult.invalidChars.length > 0);
});

test('FASTA parser handles single and multi-line sequences', () => {
  const fasta = `>HIV1_SAMPLE Sample HIV isolate
ATGTTTAAA
CCCGGGTTT
>SARS_COV2_Mpro Wuhan isolate
AAACCCGGGTTT`;
  const records = parseFasta(fasta);
  assert.equal(records.length, 2);
  assert.equal(records[0].header, 'HIV1_SAMPLE');
  assert.equal(records[0].sequence, 'ATGTTTAAACCCGGGTTT');
  assert.equal(records[1].header, 'SARS_COV2_Mpro');
});

test('Needleman-Wunsch pairwise alignment returns 100% identity for identical sequences', () => {
  const ref = 'ATGCGATCGATC';
  const query = 'ATGCGATCGATC';
  const alignment = alignPairwise(query, ref);

  assert.equal(alignment.identityPercent, 100);
  assert.equal(alignment.matches, 12);
  assert.equal(alignment.mismatches, 0);
  assert.equal(alignment.gaps, 0);
  assert.equal(alignment.substitutions.length, 0);
});

test('Pairwise alignment accurately identifies substitutions and their exact sequence positions', () => {
  const ref = 'ATGCCCATTAGTCCTATTGAGACTGTAC'; // length 28
  // Introduce substitutions at position 4 (C -> T) and position 10 (A -> G)
  const query = 'ATGTCCTTTGGTCCTATTGAGACTGTAC';
  const alignment = alignPairwise(query, ref);

  assert.ok(alignment.substitutions.length >= 2);
  const mut4 = alignment.substitutions.find((s) => s.position === 4);
  assert.ok(mut4);
  assert.equal(mut4?.refNucleotide, 'C');
  assert.equal(mut4?.altNucleotide, 'T');
  assert.equal(mut4?.mutationName, 'C4T');
});

test('Evidence annotation assigns CONFIRMED status to verified resistance loci in HIV-1 RT', () => {
  const hivRef = REFERENCE_SEQUENCES.find((r) => r.id === 'hiv1_rt_hxb2');
  assert.ok(hivRef);

  // Position 196 A -> G corresponds to M184V codon region in HIV-1 RT
  const evidence196 = annotateMutationEvidence(196, 'A', 'G', hivRef);
  assert.equal(evidence196.classification, 'CONFIRMED');
  assert.match(evidence196.reference, /Stanford HIVdb/);
  assert.match(evidence196.clinicalNote, /Lamivudine \/ Emtricitabine/);

  // Position 307 T -> C corresponds to K103N
  const evidence307 = annotateMutationEvidence(307, 'T', 'C', hivRef);
  assert.equal(evidence307.classification, 'CONFIRMED');

  // Novel or uncatalogued position should be UNKNOWN / Insufficient Evidence
  const uncatalogued = annotateMutationEvidence(12, 'T', 'C', hivRef);
  assert.equal(uncatalogued.classification, 'UNKNOWN');
  assert.match(uncatalogued.label, /Unknown \/ Insufficient Evidence/);
});

test('Demonstration sequence generator applies designated substitutions to reference', () => {
  const ref = 'ATGCGATCGATC';
  const demo = createDemonstrationQuerySequence(ref, [
    { position: 3, alt: 'A' },
    { position: 7, alt: 'T' },
  ]);
  assert.equal(demo[2], 'A');
  assert.equal(demo[6], 'T');
});
