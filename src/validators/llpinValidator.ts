import type { ValidationIssue, ValidationResult } from '../types';
import { normalizeSingleIdentifier } from '../utils/normalize';

export const LLPIN_NORMALIZED_LENGTH = 7;

const THREE_LETTERS = /^[A-Z]{3}$/;
const FOUR_DIGITS = /^[0-9]{4}$/;

export interface LlpinValidatorOptions {
  lineNumber?: number;
}

/**
 * Validates an Indian 7-character LLP Identification Number (LLPIN).
 * Accepts both compact (`AAA1234`) and presentation-hyphenated (`AAA-1234`).
 *
 * Intentionally does NOT decode listing status, state, incorporation year,
 * company type, or industry code — none of those fields are encoded in LLPIN.
 */
export function validateLLPIN(
  rawInput: string,
  options: LlpinValidatorOptions = {},
): ValidationResult {
  const lineNumber = options.lineNumber ?? 1;
  const { originalInput, normalized, hyphenRemoved } = normalizeSingleIdentifier(rawInput);

  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  if (normalized.length !== LLPIN_NORMALIZED_LENGTH) {
    errors.push({
      code: 'LLPIN_INVALID_LENGTH',
      field: 'length',
      severity: 'error',
      message: `LLPIN must be ${LLPIN_NORMALIZED_LENGTH} characters after optional hyphen normalization (e.g., AAA-1234 or AAA1234); found ${normalized.length}.`,
    });
  } else {
    const prefix = normalized.slice(0, 3);
    const sequence = normalized.slice(3, 7);

    if (!THREE_LETTERS.test(prefix)) {
      errors.push({
        code: 'LLPIN_INVALID_PREFIX',
        field: 'llpinPrefix',
        severity: 'error',
        message: `First 3 characters of LLPIN must be alphabetic letters (A–Z); found "${prefix}".`,
      });
    }

    if (!FOUR_DIGITS.test(sequence)) {
      errors.push({
        code: 'LLPIN_INVALID_SEQUENCE',
        field: 'llpinSequence',
        severity: 'error',
        message: `Last 4 characters of LLPIN must be numeric digits (0–9); found "${sequence}".`,
      });
    }
  }

  // Flag if input contained multiple hyphens or a hyphen outside index 3 (e.g., AB-12345 or AAA--1234).
  const hyphenCount = (originalInput.match(/-/g) ?? []).length;
  const hasMisplacedHyphen =
    hyphenCount > 1 || (hyphenCount === 1 && originalInput.indexOf('-') !== 3);

  if (!hyphenRemoved && hasMisplacedHyphen) {
    errors.push({
      code: 'LLPIN_INVALID_SEPARATOR',
      field: 'llpinSeparator',
      severity: 'error',
      message:
        'Only a single optional hyphen between the 3-letter prefix and 4-digit sequence is accepted (e.g., AAA-1234).',
    });
  }

  return {
    id: `${lineNumber}:${normalized}`,
    lineNumber,
    originalInput,
    identifier: normalized,
    identifierType: 'LLPIN',
    entityType: 'LLP',
    isValid: errors.length === 0,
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
    errors,
    warnings,
    verificationStatus: 'Format validated only',
  };
}
