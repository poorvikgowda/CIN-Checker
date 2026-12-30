export interface NormalizedLine {
  lineNumber: number;
  originalInput: string;
  trimmed: string;
  normalized: string;
  /** True when a single optional presentation hyphen was removed from an LLPIN candidate. */
  hyphenRemoved: boolean;
}

const LLPIN_HYPHENATED_CANDIDATE = /^[A-Z]{3}-[0-9]{4}$/;

/**
 * Splits raw pasted input on CRLF or LF line endings, preserves line numbers
 * and original values, skips blank lines, trims surrounding whitespace,
 * uppercases characters, and removes the single optional presentation hyphen
 * ONLY for canonical LLPIN candidates matching `AAA-1234`.
 *
 * Arbitrary internal characters or hyphens in malformed CINs are never stripped.
 */
export function parseAndNormalizeLines(rawInput: string): NormalizedLine[] {
  const rawLines = rawInput.split(/\r?\n/);
  const entries: NormalizedLine[] = [];

  for (let index = 0; index < rawLines.length; index++) {
    const rawLine = rawLines[index] ?? '';
    const trimmed = rawLine.trim();

    if (trimmed.length === 0) {
      continue;
    }

    const upper = trimmed.toUpperCase();
    const isHyphenatedLlpin = LLPIN_HYPHENATED_CANDIDATE.test(upper);
    const normalized = isHyphenatedLlpin ? upper.replace('-', '') : upper;

    entries.push({
      lineNumber: index + 1,
      originalInput: trimmed,
      trimmed,
      normalized,
      hyphenRemoved: isHyphenatedLlpin,
    });
  }

  return entries;
}

/**
 * Normalizes a single identifier string for direct validator invocation.
 */
export function normalizeSingleIdentifier(raw: string): {
  originalInput: string;
  normalized: string;
  hyphenRemoved: boolean;
} {
  const trimmed = raw.trim();
  const upper = trimmed.toUpperCase();
  const isHyphenatedLlpin = LLPIN_HYPHENATED_CANDIDATE.test(upper);

  return {
    originalInput: trimmed,
    normalized: isHyphenatedLlpin ? upper.replace('-', '') : upper,
    hyphenRemoved: isHyphenatedLlpin,
  };
}

/**
 * Counts non-empty lines without running full validation (used for live input badge).
 */
export function countIdentifierLines(rawInput: string): number {
  if (!rawInput) return 0;
  let count = 0;
  for (const line of rawInput.split(/\r?\n/)) {
    if (line.trim().length > 0) count++;
  }
  return count;
}
