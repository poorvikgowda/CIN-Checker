import type { ValidationResult } from '../types';

export const CSV_FILENAME = 'cin-checker-results.csv';

export const CSV_HEADERS: readonly string[] = [
  'Identifier',
  'Identifier Type',
  'Validation Status',
  'Listing Status',
  'Industry Code',
  'State Code',
  'State Name',
  'Incorporation Year',
  'Company Type Code',
  'Company Type Name',
  'Registration Number',
  'Errors',
  'Warnings',
  'Verification Status',
];

const FORMULA_PREFIX = /^[=+\-@\t\r]/;

/**
 * Escapes a single CSV cell per RFC 4180 and neutralizes spreadsheet formula
 * injection characters (`=`, `+`, `-`, `@`, tab, CR) on untrusted text values.
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return '';
  }

  let str = String(value);

  if (typeof value === 'string' && FORMULA_PREFIX.test(str)) {
    str = `'${str}`;
  }

  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

function formatFieldOrNA(
  result: ValidationResult,
  value: string | number | null,
): string {
  if (result.identifierType === 'LLPIN') {
    return 'N/A';
  }
  return value === null ? '' : String(value);
}

/**
 * Converts validation results into a CRLF-delimited RFC 4180 CSV string.
 */
export function serializeResultsToCsv(results: readonly ValidationResult[]): string {
  const rows: string[] = [CSV_HEADERS.map(escapeCsvCell).join(',')];

  for (const result of results) {
    const errorsText = result.errors.map((issue) => issue.message).join(' | ');
    const warningsText = result.warnings.map((issue) => issue.message).join(' | ');

    const row = [
      result.identifier,
      result.identifierType,
      result.isValid ? 'Valid' : 'Invalid',
      formatFieldOrNA(result, result.listingStatus),
      formatFieldOrNA(result, result.industryCode),
      formatFieldOrNA(result, result.stateCode),
      formatFieldOrNA(result, result.stateName),
      formatFieldOrNA(result, result.incorporationYear),
      formatFieldOrNA(result, result.companyTypeCode),
      formatFieldOrNA(result, result.companyTypeName),
      formatFieldOrNA(result, result.registrationNumber),
      errorsText,
      warningsText,
      result.verificationStatus,
    ];

    rows.push(row.map(escapeCsvCell).join(','));
  }

  return rows.join('\r\n');
}

/**
 * Triggers a client-side download of the generated CSV file.
 */
export function downloadResultsCsv(
  results: readonly ValidationResult[],
  filename: string = CSV_FILENAME,
): void {
  const csv = serializeResultsToCsv(results);
  // UTF-8 BOM ensures Excel opens special punctuation cleanly.
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Defer revocation slightly so Safari/Firefox finish initiating the download.
  setTimeout(() => URL.revokeObjectURL(url), 100);
}
