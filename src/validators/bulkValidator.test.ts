import { describe, expect, it } from 'vitest';
import { MAX_BULK_IDENTIFIERS, validateBulkIdentifiers } from './bulkValidator';

describe('validateBulkIdentifiers', () => {
  it('processes mixed valid and invalid entries independently while skipping blank lines', () => {
    const input = [
      'L17110MH1973PLC019786',
      '',
      '   ',
      'AAA-1234',
      'INVALID-ENTRY',
      'U72900KA2020PTC123456',
    ].join('\r\n');

    const output = validateBulkIdentifiers(input, { referenceYear: 2026 });

    expect(output.results).toHaveLength(4);
    expect(output.summary.totalChecked).toBe(4);
    expect(output.summary.validCount).toBe(3);
    expect(output.summary.invalidCount).toBe(1);
    expect(output.summary.cinCount).toBe(2);
    expect(output.summary.llpinCount).toBe(1);
    expect(output.summary.unknownCount).toBe(1);
    expect(output.summary.listedCount).toBe(1);
    expect(output.summary.unlistedCount).toBe(1);
    // Preserves real 1-based line numbers including blank lines.
    expect(output.results.map((r) => r.lineNumber)).toEqual([1, 4, 5, 6]);
  });

  it('flags duplicates consistently across normalized variants', () => {
    const input = ['AAA-1234', 'aaa1234', 'L17110MH1973PLC019786', 'l17110mh1973plc019786'].join(
      '\n',
    );

    const output = validateBulkIdentifiers(input, { referenceYear: 2026 });

    expect(output.summary.duplicateCount).toBe(2);
    expect(output.results[0]?.isDuplicate).toBe(false);
    expect(output.results[1]?.isDuplicate).toBe(true);
    expect(output.results[1]?.duplicateOfLine).toBe(1);
    expect(output.results[3]?.isDuplicate).toBe(true);
    expect(output.results[3]?.duplicateOfLine).toBe(3);
  });

  it('enforces the maximum bulk limit and reports skipped count', () => {
    const lines = Array.from(
      { length: MAX_BULK_IDENTIFIERS + 5 },
      (_, i) => `U72900KA2020PTC${String(i).padStart(6, '0')}`,
    );

    const output = validateBulkIdentifiers(lines.join('\n'), { referenceYear: 2026 });

    expect(output.exceededLimit).toBe(true);
    expect(output.results).toHaveLength(MAX_BULK_IDENTIFIERS);
    expect(output.summary.truncatedCount).toBe(5);
  });

  it('computes state distribution exclusively from CIN entries', () => {
    const input = [
      'L17110MH1973PLC019786',
      'U72900MH2020PTC111111',
      'U72900KA2020PTC123456',
      'AAA-1234',
    ].join('\n');

    const output = validateBulkIdentifiers(input, { referenceYear: 2026 });

    expect(output.summary.stateDistribution).toEqual([
      { stateCode: 'MH', stateName: 'Maharashtra', count: 2, isHistorical: false },
      { stateCode: 'KA', stateName: 'Karnataka', count: 1, isHistorical: false },
    ]);
  });
});
