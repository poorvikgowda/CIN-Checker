import type {
  BulkSummary,
  BulkValidationOutput,
  StateDistributionEntry,
  ValidationResult,
} from '../types';
import { parseAndNormalizeLines } from '../utils/normalize';
import { CIN_LENGTH, validateCIN } from './cinValidator';
import { LLPIN_NORMALIZED_LENGTH, validateLLPIN } from './llpinValidator';

export const MAX_BULK_IDENTIFIERS = 1000;

export interface BulkValidatorOptions {
  maxLimit?: number;
  referenceYear?: number;
}

/**
 * Classifies a normalized identifier into CIN, LLPIN, or Unknown so the right
 * independent validator runs without rejecting malformed near-misses prematurely.
 */
function classifyAndValidate(
  originalInput: string,
  normalized: string,
  lineNumber: number,
  referenceYear?: number,
): ValidationResult {
  // Exact 21 chars or clearly CIN-like (starts with L/U followed by digits/alphanumerics >= 12 chars)
  if (normalized.length === CIN_LENGTH) {
    return validateCIN(originalInput, { lineNumber, referenceYear });
  }

  // Standard 7-char LLPIN or hyphenated candidate (e.g. AB-1234, AAA--1234)
  if (
    normalized.length === LLPIN_NORMALIZED_LENGTH ||
    /^[A-Z]{2,4}-+[0-9A-Z]{2,5}$/.test(normalized)
  ) {
    return validateLLPIN(originalInput, { lineNumber });
  }

  // Clearly malformed CIN attempt (e.g., too short or too long starting with L/U + digits)
  if (normalized.length > LLPIN_NORMALIZED_LENGTH + 1) {
    const looksLikeCin = /^[A-Z0-9]{10,}$/.test(normalized);
    if (looksLikeCin) {
      return validateCIN(originalInput, { lineNumber, referenceYear });
    }
  }

  return {
    id: `${lineNumber}:${normalized}`,
    lineNumber,
    originalInput,
    identifier: normalized,
    identifierType: 'Unknown',
    entityType: 'Unknown',
    isValid: false,
    isDuplicate: false,
    duplicateOfLine: null,
    listingStatus: null,
    industryCode: null,
    stateCode: null,
    stateName: null,
    stateIsHistorical: false,
    stateNote: null,
    incorporationYear: null,
    companyTypeCode: null,
    companyTypeName: null,
    companyTypeNote: null,
    registrationNumber: null,
    segments: [],
    errors: [
      {
        code: 'UNKNOWN_IDENTIFIER_FORMAT',
        field: 'length',
        severity: 'error',
        message: `Unrecognized format (${normalized.length} characters). Expected a 21-character CIN or a 7-character LLPIN (optionally AAA-1234).`,
      },
    ],
    warnings: [],
    verificationStatus: 'Format validated only',
  };
}

function buildSummary(
  results: readonly ValidationResult[],
  truncatedCount: number,
): BulkSummary {
  let validCount = 0;
  let invalidCount = 0;
  let warningCount = 0;
  let duplicateCount = 0;
  let cinCount = 0;
  let llpinCount = 0;
  let unknownCount = 0;
  let listedCount = 0;
  let unlistedCount = 0;

  const stateCounts = new Map<string, StateDistributionEntry>();

  for (const r of results) {
    if (r.isValid) validCount++;
    else invalidCount++;

    if (r.warnings.length > 0) warningCount++;
    if (r.isDuplicate) duplicateCount++;

    if (r.identifierType === 'CIN') {
      cinCount++;
      if (r.listingStatus === 'Listed') listedCount++;
      else if (r.listingStatus === 'Unlisted') unlistedCount++;

      if (r.stateCode && r.stateName) {
        const existing = stateCounts.get(r.stateCode);
        if (existing) {
          existing.count += 1;
        } else {
          stateCounts.set(r.stateCode, {
            stateCode: r.stateCode,
            stateName: r.stateName,
            count: 1,
            isHistorical: r.stateIsHistorical,
          });
        }
      }
    } else if (r.identifierType === 'LLPIN') {
      llpinCount++;
    } else {
      unknownCount++;
    }
  }

  const stateDistribution = Array.from(stateCounts.values()).sort(
    (a, b) => b.count - a.count || a.stateCode.localeCompare(b.stateCode),
  );

  return {
    totalChecked: results.length,
    validCount,
    invalidCount,
    warningCount,
    duplicateCount,
    cinCount,
    llpinCount,
    unknownCount,
    listedCount,
    unlistedCount,
    stateDistribution,
    truncatedCount,
  };
}

/**
 * Validates a multi-line string of CIN and LLPIN identifiers independently.
 * Blank lines are skipped, duplicates are flagged (referencing their first line),
 * and one invalid entry never interrupts processing of the remaining entries.
 */
export function validateBulkIdentifiers(
  rawInput: string,
  options: BulkValidatorOptions = {},
): BulkValidationOutput {
  const maxLimit = options.maxLimit ?? MAX_BULK_IDENTIFIERS;
  const allEntries = parseAndNormalizeLines(rawInput);
  const exceededLimit = allEntries.length > maxLimit;
  const entries = exceededLimit ? allEntries.slice(0, maxLimit) : allEntries;
  const truncatedCount = exceededLimit ? allEntries.length - maxLimit : 0;

  const firstSeenByIdentifier = new Map<string, number>();
  const results: ValidationResult[] = [];

  for (const entry of entries) {
    const result = classifyAndValidate(
      entry.originalInput,
      entry.normalized,
      entry.lineNumber,
      options.referenceYear,
    );

    const firstLine = firstSeenByIdentifier.get(result.identifier);
    if (firstLine !== undefined) {
      result.isDuplicate = true;
      result.duplicateOfLine = firstLine;
      result.warnings.push({
        code: 'DUPLICATE_IDENTIFIER',
        field: 'duplicate',
        severity: 'warning',
        message: `Duplicate entry; first appeared on line ${firstLine}.`,
      });
    } else {
      firstSeenByIdentifier.set(result.identifier, entry.lineNumber);
    }

    results.push(result);
  }

  return {
    results,
    summary: buildSummary(results, truncatedCount),
    exceededLimit,
    maxLimit,
  };
}
