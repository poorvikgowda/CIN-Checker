import { describe, expect, it } from 'vitest';
import {
  countIdentifierLines,
  normalizeSingleIdentifier,
  parseAndNormalizeLines,
} from './normalize';

describe('normalize utilities', () => {
  it('supports CRLF and LF endings while skipping blank lines', () => {
    const lines = parseAndNormalizeLines('  abc1234 \r\n\n\tL17110MH1973PLC019786\r\n  ');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toEqual({
      lineNumber: 1,
      originalInput: 'abc1234',
      trimmed: 'abc1234',
      normalized: 'ABC1234',
      hyphenRemoved: false,
    });
    expect(lines[1]?.lineNumber).toBe(3);
  });

  it('strips hyphen ONLY for canonical AAA-1234 LLPIN format', () => {
    expect(normalizeSingleIdentifier('aaa-1234')).toEqual({
      originalInput: 'aaa-1234',
      normalized: 'AAA1234',
      hyphenRemoved: true,
    });
    expect(normalizeSingleIdentifier('L17110-MH1973PLC019786')).toEqual({
      originalInput: 'L17110-MH1973PLC019786',
      normalized: 'L17110-MH1973PLC019786',
      hyphenRemoved: false,
    });
  });

  it('counts non-empty identifier lines accurately', () => {
    expect(countIdentifierLines('')).toBe(0);
    expect(countIdentifierLines('   \n\r\n  ')).toBe(0);
    expect(countIdentifierLines('AAA-1234\n\nBBB-5678\r\n')).toBe(2);
  });
});
