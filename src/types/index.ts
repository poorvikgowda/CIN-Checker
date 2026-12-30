export type IdentifierType = 'CIN' | 'LLPIN' | 'Unknown';

export type EntityType = 'Company' | 'LLP' | 'Unknown';

export type ListingStatus = 'Listed' | 'Unlisted';

export type VerificationStatus = 'Format validated only';

export type IssueSeverity = 'error' | 'warning';

export type ValidationField =
  | 'identifier'
  | 'length'
  | 'listingStatus'
  | 'industryCode'
  | 'stateCode'
  | 'incorporationYear'
  | 'companyType'
  | 'registrationNumber'
  | 'llpinPrefix'
  | 'llpinSequence'
  | 'llpinSeparator'
  | 'duplicate';

export interface ValidationIssue {
  code: string;
  field: ValidationField;
  severity: IssueSeverity;
  message: string;
}

export interface CinSegmentBreakdown {
  label: string;
  position: string;
  rawValue: string;
  description: string;
  status: 'valid' | 'invalid' | 'warning';
}

export interface ValidationResult {
  /** Unique row key for React rendering (lineNumber + normalized value). */
  id: string;
  /** 1-indexed line number from the user's input. */
  lineNumber: number;
  /** Raw trimmed line preserved as submitted (before uppercase/hyphen changes). */
  originalInput: string;
  /** Canonical normalized identifier (uppercase; optional LLPIN hyphen stripped). */
  identifier: string;
  /** Detected identifier family. */
  identifierType: IdentifierType;
  /** Human-readable entity category. */
  entityType: EntityType;
  /** True when all structural validation rules pass (warnings still allow true). */
  isValid: boolean;
  /** True if the exact same normalized identifier appeared on an earlier line. */
  isDuplicate: boolean;
  /** Line number of the first occurrence when isDuplicate is true. */
  duplicateOfLine: number | null;
  /** Encoded listing status for CIN; null for LLPIN or undetermined entries. */
  listingStatus: ListingStatus | null;
  /** 5-digit NIC industry code for CIN; null for LLPIN. */
  industryCode: string | null;
  /** 2-letter state or ROC jurisdiction code for CIN; null for LLPIN. */
  stateCode: string | null;
  /** Resolved state / UT / ROC name when recognized; null otherwise. */
  stateName: string | null;
  /** True when the matched state code is historical or superseded. */
  stateIsHistorical: boolean;
  /** Optional contextual note about historical or sub-ROC codes. */
  stateNote: string | null;
  /** 4-digit year of incorporation for CIN; null for LLPIN. */
  incorporationYear: number | null;
  /** 3-letter company classification code for CIN; null for LLPIN. */
  companyTypeCode: string | null;
  /** Documented description of the company type code when recognized. */
  companyTypeName: string | null;
  /** Optional caveat for classifications such as OPC or historical categories. */
  companyTypeNote: string | null;
  /** 6-digit ROC sequential registration number for CIN; null for LLPIN. */
  registrationNumber: string | null;
  /** Optional segment-by-segment breakdown for CIN inspection drawer. */
  segments: CinSegmentBreakdown[];
  /** Structural validation errors that cause isValid to be false. */
  errors: ValidationIssue[];
  /** Non-fatal warnings (e.g. historical state code, unknown classification code, duplicate). */
  warnings: ValidationIssue[];
  /** Always explicit about verification scope. */
  verificationStatus: VerificationStatus;
}

export interface StateDistributionEntry {
  stateCode: string;
  stateName: string;
  count: number;
  isHistorical: boolean;
}

export interface BulkSummary {
  totalChecked: number;
  validCount: number;
  invalidCount: number;
  warningCount: number;
  duplicateCount: number;
  cinCount: number;
  llpinCount: number;
  unknownCount: number;
  listedCount: number;
  unlistedCount: number;
  stateDistribution: StateDistributionEntry[];
  truncatedCount: number;
}

export interface BulkValidationOutput {
  results: ValidationResult[];
  summary: BulkSummary;
  exceededLimit: boolean;
  maxLimit: number;
}

export type StatusFilter = 'all' | 'valid' | 'invalid' | 'warning';
export type TypeFilter = 'all' | 'CIN' | 'LLPIN' | 'Unknown';
export type SortField =
  | 'lineNumber'
  | 'identifier'
  | 'identifierType'
  | 'status'
  | 'listingStatus'
  | 'state'
  | 'incorporationYear'
  | 'companyType'
  | 'industryCode';
export type SortDirection = 'asc' | 'desc';

export interface StateCodeInfo {
  code: string;
  name: string;
  category: 'state' | 'union-territory' | 'historical' | 'roc';
  isHistorical: boolean;
  supersededBy?: string;
  note?: string;
}

export interface CompanyTypeInfo {
  code: string;
  name: string;
  description: string;
  isHistorical?: boolean;
  note?: string;
}
