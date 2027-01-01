# 04 — Validation Results and Error Handling

> **Note:** This is a genuine development decision log summarized from the actual implementation session. It is not a raw ChatGPT export.

## Structured Result Shape (`src/types/index.ts`)

Every validated line returns a single strongly typed `ValidationResult` object so the table, detail drawer, summary cards, clipboard summary, and CSV export all share one source of truth:

- Identity & tracking: `id`, `lineNumber`, `originalInput`, `identifier` (canonical normalized), `identifierType` (`CIN` | `LLPIN` | `Unknown`), `entityType` (`Company` | `LLP` | `Unknown`).
- Validation state: `isValid`, `isDuplicate`, `duplicateOfLine`, `errors: ValidationIssue[]`, `warnings: ValidationIssue[]`, `verificationStatus: 'Format validated only'`.
- Decoded CIN fields (`null` for LLPINs and undecodable segments): `listingStatus`, `industryCode`, `stateCode`, `stateName`, `stateIsHistorical`, `stateNote`, `incorporationYear`, `companyTypeCode`, `companyTypeName`, `companyTypeNote`, `registrationNumber`.
- Segment breakdown: `segments: CinSegmentBreakdown[]` (6 ordered entries for CIN inspection).

## Independent Segment Error Collection

Rather than stopping at the first error, `validateCIN` validates **all 6 segments independently** when length is 21 characters. For example, `U17110ZZ2099PTC00001A` reports separate, actionable errors for:

- Unknown state code (`ZZ`)
- Implausible incorporation year (`2099`)
- Non-numeric ROC registration number (`00001A`)

If length is not 21 characters, `validateCIN` returns `CIN_INVALID_LENGTH` without attempting meaningless segment slicing.

## Errors vs. Warnings

The app clearly separates fatal structural errors from non-fatal warnings:

| Type | Examples | Effect on `isValid` |
| :--- | :--- | :--- |
| **Error** | Wrong length, invalid listing prefix (`X`), non-numeric NIC/year/reg no., unknown state code, implausible year (`< 1850` or future), misplaced/double LLPIN hyphen | `false` (`Invalid`) |
| **Warning** | Historical/alternate state code (`OR`, `TG`, `UR`, `UA`, `UK`, `CG`, `DD`, `LH`), unmapped 3-letter company type (`XYZ`), all-zero reg no. (`000000`), duplicate normalized identifier | Remains `true` if no errors (`Valid · Warning`) |

## Empty, Invalid, and Feedback States

- **Empty submission:** Clicking Validate with only whitespace/blank lines displays an accessible inline `role="alert"` error message below the textarea without replacing existing results.
- **No matching filter results:** Displays a clean empty filter state with a one-click `Clear filters` button.
- **Over-limit input:** Displays an inline warning before validation and a summary alert banner after validation reporting how many lines were skipped beyond `1,000`.
- **Detail drawer (`ResultDetails.tsx`):** Shows original vs. normalized input when modified, full error/warning lists, segment-by-segment cards with status icons, decoded record fields (with historical/OPC/FLC notes), and an explicit link to verify on `mca.gov.in`.
- **Clipboard & toast feedback (`useToast.ts`):** Uses `navigator.clipboard.writeText` with a legacy textarea fallback and announces outcomes via a dismissible `role="status"` / `aria-live="polite"` toast.

## Honesty Around Verification

Every result carries `verificationStatus: 'Format validated only'`. Both the hero banner, detail drawer, documentation modal, footer, and CSV export avoid wording that could imply live MCA record lookup.
