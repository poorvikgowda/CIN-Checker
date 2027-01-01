# 07 — Testing and Bug Fixing

> **Note:** This is a genuine development decision log summarized from the actual testing and audit session. It is not a raw ChatGPT export.

## Test Setup

- **Framework:** Vitest 3 (`globals: true`, `environment: 'jsdom'`, setup file `src/test/setup.ts` loading `@testing-library/jest-dom/vitest`).
- **Integration tests:** React Testing Library + `@testing-library/user-event`.
- **Coverage:** `@vitest/coverage-v8` targeting `src/validators/**`, `src/utils/**`, and `src/data/**`.

## Test Files (6 Suites, 34 Tests)

1. `src/validators/cinValidator.test.ts` (13 tests): Listed/unlisted valid CINs, lowercase & whitespace normalization, invalid length (short/long), invalid listing prefix, non-numeric NIC code, non-alpha and unknown state codes, historical state code warning (`OR`), regional ROC + `OPC` (`PN`), non-numeric and out-of-range incorporation years (`1799`, `2099`), invalid company type characters, unknown 3-letter company type warning (`XYZ`), non-numeric registration number, all-zero registration warning (`000000`), and multi-error aggregation.
2. `src/validators/llpinValidator.test.ts` (7 tests): Valid compact LLPIN with `null` unencoded fields, valid hyphenated `AAA-1234`, lowercase/whitespace normalization, invalid lengths, invalid prefix/sequence, misplaced/double hyphens, and regression test for `AAA-12345` (length error without misleading separator error).
3. `src/validators/bulkValidator.test.ts` (4 tests): Mixed valid/invalid entries with blank lines and CRLF endings preserving 1-based line numbers, normalized duplicate detection, `MAX_BULK_IDENTIFIERS` (1,000) truncation, and CIN-only state distribution.
4. `src/utils/normalize.test.ts` (3 tests): CRLF/LF line splitting, hyphen stripping limited strictly to `AAA-1234`, and non-empty line counting.
5. `src/utils/exportCSV.test.ts` (4 tests): RFC 4180 quoting/escaping, formula-injection neutralization, CIN/LLPIN CSV serialization with `N/A`, and `downloadResultsCsv` download + delayed `revokeObjectURL` (with mocked URL API and timer).
6. `src/App.test.tsx` (3 tests): Initial empty state + empty submission accessible alert, full sample load → bulk validate → filter → reset → detail drawer → Escape close flow, and Documentation modal Escape close + dark/light theme toggle.

## Bugs Found & Fixed During Development and Audit

| Bug / Issue | Root Cause | Fix |
| :--- | :--- | :--- |
| TypeScript error on `./index.css` import | Missing Vite client ambient types | Added `src/vite-env.d.ts` (`/// <reference types="vite/client" />`) |
| TypeScript error on `process.env` in `vite.config.ts` | `@types/node` not installed | Switched to Vite's built-in `loadEnv(mode, '.', 'VITE_')` |
| Misleading `LLPIN_INVALID_SEPARATOR` on `AAA-12345` | Check fired whenever any hyphen was present on an invalid LLPIN | Restricted `LLPIN_INVALID_SEPARATOR` to multiple hyphens or hyphen outside index 3; added unit test |
| Dangling `aria-describedby` ID on textarea | Referenced `identifier-input-error` even when no error element was rendered | Conditionally attach `identifier-input-error` only when `inputError` is non-null |
| Tailwind v4 `divide-y` border color fallback | Inline `style={{ borderColor }}` on parent doesn't color child row borders in Tailwind v4 | Switched to `divide-[var(--border-subtle)]` in `ResultsTable.tsx` and `ResultDetails.tsx` |
| Modal/drawer Tab focus could escape behind backdrop | Only Escape close & focus restore were wired | Added `Tab` / `Shift+Tab` focus trap in both `ResultDetails.tsx` and `DocsModal.tsx` |
| Ambiguous mobile `"View details"` button names | Repeated text without identifier context | Added `aria-label="View details for <identifier>"` |
| Ambiguous summary sublabel | `"X total with warnings"` under Invalid card | Clarified to `"X flagged with warnings"` |
| Hardcoded `./favicon.svg` path | Less safe on nested SPA routes | Changed to `%BASE_URL%favicon.svg` |

## Latest Verification Run Results

Executed after all fixes via `typecheck`, `lint`, `test:coverage`, and `build`:

- `npm run typecheck` — exit `0`
- `npm run lint` — exit `0` (0 errors, 0 warnings)
- `npm run test:coverage` — **6/6 files, 34/34 tests passed**; coverage across `data/`, `utils/`, `validators/`: **100% Stmts, 100% Funcs, 100% Lines, 97.26% Branches**
- `npm run build` — exit `0` (`dist/index.html` 1.09 kB, CSS 26.83 kB / 6.06 kB gzip, JS 309.79 kB / 89.87 kB gzip)
