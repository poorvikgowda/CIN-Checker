# 05 — Bulk Validation, Search and Filters

> **Note:** This is a genuine development decision log summarized from the actual implementation session. It is not a raw ChatGPT export.

## Multi-Line Normalization (`src/utils/normalize.ts`)

Pasted inputs from spreadsheets, PDFs, or emails commonly contain messy whitespace, Windows line endings, blank rows, and mixed casing. `parseAndNormalizeLines` handles:

- Both `CRLF` (`\r\n`) and `LF` (`\n`) line endings.
- Trimming surrounding spaces/tabs per line.
- Skipping blank lines **while preserving original 1-based line numbers** so users can locate errors back in their source sheet.
- Preserving `originalInput` alongside normalized uppercase `identifier`.
- Stripping the single optional presentation hyphen only for canonical `AAA-1234` LLPIN inputs.

## Classifier & Error Isolation (`src/validators/bulkValidator.ts`)

Each line is routed independently inside `classifyAndValidate`:

1. Length `21` → `validateCIN`.
2. Length `7` or hyphenated LLPIN-like pattern (`^[A-Z]{2,4}-+[0-9A-Z]{2,5}$`) → `validateLLPIN`.
3. Alphanumeric strings longer than `8` chars (`^[A-Z0-9]{10,}$`) → `validateCIN` (so near-miss CINs like 19/20/22-char strings receive a helpful `CIN_INVALID_LENGTH` error).
4. Everything else → `Unknown` entity with `UNKNOWN_IDENTIFIER_FORMAT`.

Because each entry runs in isolation, a malformed entry never prevents the rest of the batch from validating.

## Duplicate Detection

Duplicates are tracked using a `Map<string, number>` keyed by the **normalized** identifier:

- `AAA-1234` on line 1 and `aaa1234` on line 2 are recognized as the same normalized LLPIN (`AAA1234`).
- The first occurrence stays unmarked; subsequent occurrences set `isDuplicate = true`, `duplicateOfLine = firstLine`, and add a `DUPLICATE_IDENTIFIER` warning.
- Both table rows and mobile cards render a `Duplicate of L<n>` badge.

## Batch Limit & Large-Batch Responsiveness

- Capped at `MAX_BULK_IDENTIFIERS = 1000` per run.
- Live indicator in `InputPanel` warns when the pasted line count exceeds 1,000 before the user clicks Validate.
- If exceeded, the first 1,000 non-empty entries are validated and `summary.truncatedCount` is reported in an alert banner and toast.
- For batches of 200+ lines, `App.tsx` yields a short frame (`setTimeout(..., 60)`) so the `Validating…` spinner paints cleanly before synchronous validation runs.

## Search, Filters, and Sorting (`ResultsTable.tsx`)

All filtering and sorting run inside `useMemo` on the validated `results` array:

- **Search box:** Case-insensitive substring match across normalized ID, original input, identifier type, state code/name, company type code/name, NIC code, incorporation year, error messages, and warning messages.
- **Status filter:** `All statuses`, `Valid only`, `Invalid only`, `Has warnings`.
- **Type filter:** `All types`, `Company CIN`, `LLPIN`, `Unrecognized`.
- **Sorting:** Clickable headers with `aria-sort` across Identifier, Type, Status (invalid → warning → valid), Listing, State/ROC, Year, Company Type, and NIC Code, with line-number tie-breaking for deterministic order.
- **Reset:** One-click `Reset` button appears whenever a search term or filter is active, and the CSV button explicitly labels whether it is exporting filtered rows or the full batch.

## Sample Dataset (`src/data/sampleIdentifiers.ts`)

`Load sample data` populates 12 clearly labeled illustrative examples covering listed/unlisted CINs, lowercase input, historical `OR` code, regional `PN` ROC + `OPC`, unknown `XYZ` code warning, hyphenated and compact LLPINs, duplicate detection, invalid prefix, multi-error CIN, malformed hyphenated LLPIN, and truncated CIN length.
