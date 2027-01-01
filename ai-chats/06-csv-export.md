# 06 — CSV Export

> **Note:** This is a genuine development decision log summarized from the actual implementation session. It is not a raw ChatGPT export.

## Implementation (`src/utils/exportCSV.ts`)

CSV generation and download are isolated from UI components so serialization and escaping can be thoroughly unit tested.

- **Filename:** `cin-checker-results.csv`
- **Line endings:** `CRLF` (`\r\n`) per RFC 4180 for broad Excel/Sheets compatibility.
- **Encoding:** Prepends a UTF-8 BOM (`\uFEFF`) so Microsoft Excel opens em-dashes and Unicode punctuation properly without garbled characters.

## Included Columns (14)

1. `Identifier`
2. `Identifier Type`
3. `Validation Status`
4. `Listing Status`
5. `Industry Code`
6. `State Code`
7. `State Name`
8. `Incorporation Year`
9. `Company Type Code`
10. `Company Type Name`
11. `Registration Number`
12. `Errors` (multiple issues joined with ` | `)
13. `Warnings` (multiple issues joined with ` | `)
14. `Verification Status`

For `LLPIN` rows, all unencoded fields (`Listing Status`, `Industry Code`, `State Code`, `State Name`, `Incorporation Year`, `Company Type Code`, `Company Type Name`, `Registration Number`) export as `N/A` rather than blank or invented values.

## Escaping & Security

`escapeCsvCell` applies two protections:

1. **Spreadsheet formula-injection guard:** Because users can paste arbitrary invalid strings into the textarea, any string value starting with `=`, `+`, `-`, `@`, `\t`, or `\r` is prefixed with a single quote (`'`) so Excel/LibreOffice will not evaluate it as a formula.
2. **RFC 4180 quoting:** Any cell containing `,`, `"`, `\r`, or `\n` is wrapped in double quotes, with internal double quotes doubled (`""`).

## UX & Browser Cleanup

- The export button sits directly in the results toolbar and adapts its label clearly:
  - Unfiltered: `Export CSV (<total>)`
  - Filtered: `Export filtered CSV (<filtered>)`
- Disabled when zero rows match current filters.
- Uses a temporary `Blob` URL and hidden `<a>` click, deferring `URL.revokeObjectURL(url)` by `100ms` so Safari/Firefox finish starting the download.
- Displays a confirmation toast naming the file and exported row count.
