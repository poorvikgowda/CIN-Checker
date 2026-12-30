import { lookupCompanyType } from '../data/companyTypes';
import { lookupStateCode } from '../data/stateCodes';
import type {
  CinSegmentBreakdown,
  ListingStatus,
  ValidationIssue,
  ValidationResult,
} from '../types';
import { normalizeSingleIdentifier } from '../utils/normalize';

export const CIN_LENGTH = 21;
/** Oldest surviving Indian companies date back to the mid-19th century Companies Acts. */
export const MIN_INCORPORATION_YEAR = 1850;

const FIVE_DIGITS = /^\d{5}$/;
const TWO_LETTERS = /^[A-Z]{2}$/;
const FOUR_DIGITS = /^\d{4}$/;
const THREE_LETTERS = /^[A-Z]{3}$/;
const SIX_DIGITS = /^\d{6}$/;

export interface CinValidatorOptions {
  lineNumber?: number;
  /** Override current year for deterministic unit testing. */
  referenceYear?: number;
}

interface SegmentCheckResult<T> {
  value: T | null;
  status: 'valid' | 'invalid' | 'warning';
  description: string;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

function validateListingStatus(char: string): SegmentCheckResult<ListingStatus> {
  if (char === 'L') {
    return {
      value: 'Listed',
      status: 'valid',
      description: 'Listed on a recognized stock exchange (L)',
      errors: [],
      warnings: [],
    };
  }
  if (char === 'U') {
    return {
      value: 'Unlisted',
      status: 'valid',
      description: 'Unlisted company (U)',
      errors: [],
      warnings: [],
    };
  }

  return {
    value: null,
    status: 'invalid',
    description: `Unrecognized listing status "${char}"`,
    errors: [
      {
        code: 'CIN_INVALID_LISTING_STATUS',
        field: 'listingStatus',
        severity: 'error',
        message: `Position 1 must be "L" (Listed) or "U" (Unlisted); found "${char}".`,
      },
    ],
    warnings: [],
  };
}

function validateIndustryCode(segment: string): SegmentCheckResult<string> {
  if (FIVE_DIGITS.test(segment)) {
    return {
      value: segment,
      status: 'valid',
      description: `5-digit NIC economic activity code (${segment})`,
      errors: [],
      warnings: [],
    };
  }

  return {
    value: null,
    status: 'invalid',
    description: `Non-numeric industry code "${segment}"`,
    errors: [
      {
        code: 'CIN_INVALID_INDUSTRY_CODE',
        field: 'industryCode',
        severity: 'error',
        message: `Positions 2–6 must be 5 numeric digits (NIC industry code); found "${segment}".`,
      },
    ],
    warnings: [],
  };
}

function validateStateCode(
  segment: string,
): SegmentCheckResult<{ code: string; name: string; isHistorical: boolean; note: string | null }> {
  if (!TWO_LETTERS.test(segment)) {
    return {
      value: null,
      status: 'invalid',
      description: `Non-alphabetic state/ROC code "${segment}"`,
      errors: [
        {
          code: 'CIN_STATE_NOT_ALPHA',
          field: 'stateCode',
          severity: 'error',
          message: `Positions 7–8 must be 2 alphabetic characters (state or ROC code); found "${segment}".`,
        },
      ],
      warnings: [],
    };
  }

  const info = lookupStateCode(segment);
  if (!info) {
    return {
      value: null,
      status: 'invalid',
      description: `Unrecognized state/ROC code "${segment}"`,
      errors: [
        {
          code: 'CIN_UNKNOWN_STATE_CODE',
          field: 'stateCode',
          severity: 'error',
          message: `State or ROC code "${segment}" (positions 7–8) is not recognized in the configured MCA mapping.`,
        },
      ],
      warnings: [],
    };
  }

  const warnings: ValidationIssue[] = [];
  if (info.isHistorical) {
    const replacement = info.supersededBy ? ` (current code: ${info.supersededBy})` : '';
    warnings.push({
      code: 'CIN_HISTORICAL_STATE_CODE',
      field: 'stateCode',
      severity: 'warning',
      message: `State code "${segment}" is historical or alternate for ${info.name}${replacement}.`,
    });
  }

  return {
    value: {
      code: info.code,
      name: info.name,
      isHistorical: info.isHistorical,
      note: info.note ?? null,
    },
    status: info.isHistorical ? 'warning' : 'valid',
    description: info.isHistorical
      ? `${info.name} — historical/alternate code`
      : info.name,
    errors: [],
    warnings,
  };
}

function validateIncorporationYear(
  segment: string,
  referenceYear: number,
): SegmentCheckResult<number> {
  if (!FOUR_DIGITS.test(segment)) {
    return {
      value: null,
      status: 'invalid',
      description: `Non-numeric incorporation year "${segment}"`,
      errors: [
        {
          code: 'CIN_YEAR_NOT_NUMERIC',
          field: 'incorporationYear',
          severity: 'error',
          message: `Positions 9–12 must be a 4-digit incorporation year; found "${segment}".`,
        },
      ],
      warnings: [],
    };
  }

  const year = Number.parseInt(segment, 10);
  if (year < MIN_INCORPORATION_YEAR || year > referenceYear) {
    return {
      value: year,
      status: 'invalid',
      description: `Implausible year (${year})`,
      errors: [
        {
          code: 'CIN_YEAR_OUT_OF_RANGE',
          field: 'incorporationYear',
          severity: 'error',
          message: `Incorporation year ${year} (positions 9–12) is outside the plausible range (${MIN_INCORPORATION_YEAR}–${referenceYear}).`,
        },
      ],
      warnings: [],
    };
  }

  return {
    value: year,
    status: 'valid',
    description: `Year of incorporation (${year})`,
    errors: [],
    warnings: [],
  };
}

function validateCompanyType(
  segment: string,
): SegmentCheckResult<{ code: string; name: string | null; note: string | null }> {
  if (!THREE_LETTERS.test(segment)) {
    return {
      value: null,
      status: 'invalid',
      description: `Non-alphabetic company classification "${segment}"`,
      errors: [
        {
          code: 'CIN_COMPANY_TYPE_NOT_ALPHA',
          field: 'companyType',
          severity: 'error',
          message: `Positions 13–15 must be 3 alphabetic characters (company classification); found "${segment}".`,
        },
      ],
      warnings: [],
    };
  }

  const info = lookupCompanyType(segment);
  if (!info) {
    return {
      value: {
        code: segment,
        name: null,
        note: null,
      },
      status: 'warning',
      description: `Unmapped classification code "${segment}" (kept for review)`,
      errors: [],
      warnings: [
        {
          code: 'CIN_UNKNOWN_COMPANY_TYPE',
          field: 'companyType',
          severity: 'warning',
          message: `Company classification code "${segment}" (positions 13–15) is not in the built-in mapping. Structural format is preserved; verify against official MCA records.`,
        },
      ],
    };
  }

  return {
    value: {
      code: info.code,
      name: info.name,
      note: info.note ?? null,
    },
    status: 'valid',
    description: `${info.name} (${info.code})`,
    errors: [],
    warnings: [],
  };
}

function validateRegistrationNumber(segment: string): SegmentCheckResult<string> {
  if (!SIX_DIGITS.test(segment)) {
    return {
      value: null,
      status: 'invalid',
      description: `Non-numeric registration number "${segment}"`,
      errors: [
        {
          code: 'CIN_INVALID_REG_NUMBER',
          field: 'registrationNumber',
          severity: 'error',
          message: `Positions 16–21 must be 6 numeric digits (ROC registration number); found "${segment}".`,
        },
      ],
      warnings: [],
    };
  }

  const warnings: ValidationIssue[] = [];
  if (segment === '000000') {
    warnings.push({
      code: 'CIN_ZERO_REG_NUMBER',
      field: 'registrationNumber',
      severity: 'warning',
      message: 'ROC registration number is all zeros (000000); verify authenticity on MCA.',
    });
  }

  return {
    value: segment,
    status: warnings.length > 0 ? 'warning' : 'valid',
    description: `ROC sequential number (${segment})`,
    errors: [],
    warnings,
  };
}

/**
 * Validates an Indian 21-character Corporate Identity Number (CIN) segment by segment.
 * Does NOT perform live MCA verification.
 */
export function validateCIN(
  rawInput: string,
  options: CinValidatorOptions = {},
): ValidationResult {
  const lineNumber = options.lineNumber ?? 1;
  const referenceYear = options.referenceYear ?? new Date().getFullYear();
  const { originalInput, normalized } = normalizeSingleIdentifier(rawInput);

  const baseResult: ValidationResult = {
    id: `${lineNumber}:${normalized}`,
    lineNumber,
    originalInput,
    identifier: normalized,
    identifierType: 'CIN',
    entityType: 'Company',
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
    errors: [],
    warnings: [],
    verificationStatus: 'Format validated only',
  };

  if (normalized.length !== CIN_LENGTH) {
    return {
      ...baseResult,
      errors: [
        {
          code: 'CIN_INVALID_LENGTH',
          field: 'length',
          severity: 'error',
          message: `CIN must be exactly ${CIN_LENGTH} characters; found ${normalized.length}.`,
        },
      ],
    };
  }

  const listingRaw = normalized.slice(0, 1);
  const industryRaw = normalized.slice(1, 6);
  const stateRaw = normalized.slice(6, 8);
  const yearRaw = normalized.slice(8, 12);
  const companyTypeRaw = normalized.slice(12, 15);
  const regRaw = normalized.slice(15, 21);

  const listingCheck = validateListingStatus(listingRaw);
  const industryCheck = validateIndustryCode(industryRaw);
  const stateCheck = validateStateCode(stateRaw);
  const yearCheck = validateIncorporationYear(yearRaw, referenceYear);
  const companyTypeCheck = validateCompanyType(companyTypeRaw);
  const regCheck = validateRegistrationNumber(regRaw);

  const errors = [
    ...listingCheck.errors,
    ...industryCheck.errors,
    ...stateCheck.errors,
    ...yearCheck.errors,
    ...companyTypeCheck.errors,
    ...regCheck.errors,
  ];

  const warnings = [
    ...listingCheck.warnings,
    ...industryCheck.warnings,
    ...stateCheck.warnings,
    ...yearCheck.warnings,
    ...companyTypeCheck.warnings,
    ...regCheck.warnings,
  ];

  const segments: CinSegmentBreakdown[] = [
    {
      label: 'Listing Status',
      position: '1',
      rawValue: listingRaw,
      description: listingCheck.description,
      status: listingCheck.status,
    },
    {
      label: 'Industry Code (NIC)',
      position: '2–6',
      rawValue: industryRaw,
      description: industryCheck.description,
      status: industryCheck.status,
    },
    {
      label: 'State / ROC Code',
      position: '7–8',
      rawValue: stateRaw,
      description: stateCheck.description,
      status: stateCheck.status,
    },
    {
      label: 'Incorporation Year',
      position: '9–12',
      rawValue: yearRaw,
      description: yearCheck.description,
      status: yearCheck.status,
    },
    {
      label: 'Company Classification',
      position: '13–15',
      rawValue: companyTypeRaw,
      description: companyTypeCheck.description,
      status: companyTypeCheck.status,
    },
    {
      label: 'ROC Registration No.',
      position: '16–21',
      rawValue: regRaw,
      description: regCheck.description,
      status: regCheck.status,
    },
  ];

  return {
    ...baseResult,
    isValid: errors.length === 0,
    listingStatus: listingCheck.value,
    industryCode: industryCheck.value,
    stateCode: stateCheck.value?.code ?? null,
    stateName: stateCheck.value?.name ?? null,
    stateIsHistorical: stateCheck.value?.isHistorical ?? false,
    stateNote: stateCheck.value?.note ?? null,
    incorporationYear: yearCheck.value,
    companyTypeCode: companyTypeCheck.value?.code ?? null,
    companyTypeName: companyTypeCheck.value?.name ?? null,
    companyTypeNote: companyTypeCheck.value?.note ?? null,
    registrationNumber: regCheck.value,
    segments,
    errors,
    warnings,
  };
}
