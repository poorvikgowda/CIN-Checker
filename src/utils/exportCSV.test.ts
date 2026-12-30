import { describe, expect, it, vi } from 'vitest';
import { validateCIN } from '../validators/cinValidator';
import { validateLLPIN } from '../validators/llpinValidator';
import {
  CSV_FILENAME,
  CSV_HEADERS,
  downloadResultsCsv,
  escapeCsvCell,
  serializeResultsToCsv,
} from './exportCSV';

describe('exportCSV utilities', () => {
  it('escapes commas, quotes, and newlines per RFC 4180', () => {
    expect(escapeCsvCell('plain')).toBe('plain');
    expect(escapeCsvCell('hello, world')).toBe('"hello, world"');
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""');
    expect(escapeCsvCell('line1\nline2')).toBe('"line1\nline2"');
    expect(escapeCsvCell(null)).toBe('');
  });

  it('neutralizes formula injection prefixes', () => {
    expect(escapeCsvCell('=cmd|"/C calc"!A0')).toBe('"\'=cmd|""/C calc""!A0"');
    expect(escapeCsvCell('+SUM(A1:A2)')).toBe("'+SUM(A1:A2)");
    expect(escapeCsvCell('@RISK')).toBe("'@RISK");
  });

  it('serializes CIN and LLPIN rows with N/A for unencoded LLPIN attributes', () => {
    const cin = validateCIN('L17110MH1973PLC019786', { referenceYear: 2026 });
    const llpin = validateLLPIN('AAA-1234');

    const csv = serializeResultsToCsv([cin, llpin]);
    const rows = csv.split('\r\n');

    expect(rows).toHaveLength(3);
    expect(rows[0]).toBe(CSV_HEADERS.join(','));
    expect(rows[1]).toContain('L17110MH1973PLC019786,CIN,Valid,Listed,17110,MH,Maharashtra,1973,PLC,Public Limited Company,019786');
    expect(rows[2]).toContain('AAA1234,LLPIN,Valid,N/A,N/A,N/A,N/A,N/A,N/A,N/A,N/A');
  });

  it('triggers a download with the configured filename and revokes the blob URL', () => {
    vi.useFakeTimers();
    const createUrl = vi.fn(() => 'blob:mock-csv');
    const revokeUrl = vi.fn();
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    Object.defineProperty(URL, 'createObjectURL', {
      value: createUrl,
      configurable: true,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      value: revokeUrl,
      configurable: true,
    });

    const cin = validateCIN('L17110MH1973PLC019786', { referenceYear: 2026 });
    downloadResultsCsv([cin]);

    expect(createUrl).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(CSV_FILENAME).toBe('cin-checker-results.csv');

    vi.advanceTimersByTime(150);
    expect(revokeUrl).toHaveBeenCalledWith('blob:mock-csv');

    clickSpy.mockRestore();
    vi.useRealTimers();
  });
});
