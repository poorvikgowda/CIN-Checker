# FileSure CIN Checker

A fast, client-side bulk validator and decoder for Indian **Corporate Identity Numbers (CIN)** and **LLP Identification Numbers (LLPIN)**. Built for Chartered Accountants, Company Secretaries, lawyers, finance teams, and compliance professionals.

> **Verification scope:** All checks run locally in your browser using structural rules and curated MCA code mappings. This tool performs **format validation only** — it does **not** query live Ministry of Corporate Affairs (MCA) records or confirm whether an entity is legally registered, active, or listed.

---

## Features

- **Bulk validation:** Paste multiple CINs and LLPINs (one per line, up to 1,000 per run) with CRLF/LF handling and blank-line skipping.
- **Independent CIN segment validation:** Validates length, listing status, 5-digit NIC industry code, state/ROC code (including historical & regional ROC codes), plausible incorporation year, company classification code, and 6-digit ROC registration number.
- **Accurate LLPIN handling:** Accepts compact (`AAA1234`) and hyphenated (`AAA-1234`) LLPINs without fabricating unencoded fields (`N/A` shown for state, year, listing, type, and NIC code).
- **Duplicate detection:** Flags repeated entries after normalization and references the original line number.
- **Non-destructive warnings:** Historical state codes (`OR`, `TG`, `UR`, `UA`, `DD`, etc.), unmapped 3-letter classification codes, and all-zero registration numbers emit warnings instead of hiding valid structural formats.
- **Search, filter & sort:** Filter by status (`Valid`, `Invalid`, `Has warnings`) or identifier type (`CIN`, `LLPIN`, `Unrecognized`), search across fields/errors, and sort any column.
- **Accessible detail drawer:** Inspect segment-by-segment CIN breakdowns, warnings, errors, and copy either the identifier or full text summary. Escape key closes modals and restores focus.
- **Safe CSV export:** Exports filtered or full results to `cin-checker-results.csv` with RFC 4180 escaping, UTF-8 BOM, and spreadsheet formula-injection neutralization.
- **Light & dark themes:** Subtle enterprise-inspired fintech palette persisted in `localStorage`.
- **Privacy-first:** Zero backend, zero telemetry, zero remote API calls.

---

## Screenshots

Capture and place verified screenshots under `docs/screenshots/` after running the app locally:

- `docs/screenshots/desktop-empty.png` — Desktop empty state (`1440px`)
- `docs/screenshots/desktop-results.png` — Desktop summary cards, state distribution & results table (`1440px`)
- `docs/screenshots/detail-drawer.png` — Segment-by-segment CIN breakdown drawer
- `docs/screenshots/mobile-results.png` — Mobile card layout (`390px`)

---

## Technology Stack

- **React 19** + **TypeScript 5.8** (strict mode, `noUncheckedIndexedAccess`)
- **Vite 6**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React**
- **Vitest**, **React Testing Library**, **jsdom**
- **ESLint 9** & **Prettier 3**

---

## CIN Structure (21 Characters)

Example: `L17110MH1973PLC019786`

| Positions | Segment | Validation Rule |
| :--- | :--- | :--- |
| `1` | Listing status | Must be `L` (Listed) or `U` (Unlisted) |
| `2–6` | Industry code (NIC) | Exactly 5 numeric digits |
| `7–8` | State / ROC code | 2 alphabetic characters matched against curated state, UT, historical, and sub-ROC codes |
| `9–12` | Incorporation year | 4 numeric digits within plausible range (`1850`–current year) |
| `13–15` | Company classification | 3 alphabetic characters (`PLC`, `PTC`, `OPC`, `GOI`, `SGC`, `FLC`, `FTC`, `NPL`, `GAP`, `GAT`, `ULL`, `ULT`); unmapped codes emit warnings |
| `16–21` | ROC registration number | Exactly 6 numeric digits (`000000` triggers a warning) |

### Historical & Regional ROC Codes

`src/data/stateCodes.ts` distinguishes:

- **Current States & UTs** (e.g., `MH`, `KA`, `DL`, `OD`, `TS`, `CT`, `UT`, `LA`, `DN`)
- **Historical / Alternate Codes** (flagged with warnings): `OR` (→ `OD`), `TG` (→ `TS`), `UR` / `UA` / `UK` (→ `UT`), `CG` (→ `CT`), `DD` (merged with `DN`), `LH` (→ `LA`)
- **Regional Sub-ROC Codes**: `PN` (Pune), `TZ` (Coimbatore), `DC` (Delhi-II), `MR` (Mumbai-II), `ME` (Nagpur), `UW` (UP-II / Noida), `WR` (Kolkata-II)

---

## LLPIN Structure (7 Characters)

Example: `AAA-1234` (normalized to `AAA1234`)

- Surrounding whitespace is trimmed and characters are uppercased.
- A **single optional hyphen** between positions 3 and 4 is removed (`^[A-Z]{3}-[0-9]{4}$`). Misplaced or double hyphens are rejected.
- Positions `1–3`: Alphabetic batch letters (`A–Z`).
- Positions `4–7`: Numeric sequential digits (`0–9`).
- LLPIN does **not** encode listing status, state, year, company classification, or industry code.

---

## Project Architecture

```text
filesure-cin-checker/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── DocsModal.tsx
│   │   ├── EmptyState.tsx
│   │   ├── Footer.tsx
│   │   ├── Header.tsx
│   │   ├── Hero.tsx
│   │   ├── InputPanel.tsx
│   │   ├── ResultDetails.tsx
│   │   ├── ResultsTable.tsx
│   │   ├── StateDistribution.tsx
│   │   ├── StatusBadge.tsx
│   │   └── SummaryCards.tsx
│   ├── data/
│   │   ├── companyTypes.ts
│   │   ├── sampleIdentifiers.ts
│   │   └── stateCodes.ts
│   ├── hooks/
│   │   ├── useTheme.ts
│   │   └── useToast.ts
│   ├── test/
│   │   └── setup.ts
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── exportCSV.ts
│   │   └── normalize.ts
│   ├── validators/
│   │   ├── bulkValidator.ts
│   │   ├── cinValidator.ts
│   │   └── llpinValidator.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── ai-chats/
│   ├── README.md
│   ├── 01-project-planning-and-requirements.md
│   ├── 02-cin-and-llpin-structure-and-validation-logic.md
│   ├── 03-frontend-development.md
│   ├── 04-validation-results-and-error-handling.md
│   ├── 05-bulk-validation-search-and-filters.md
│   ├── 06-csv-export.md
│   ├── 07-testing-and-bug-fixing.md
│   ├── 08-github-and-vercel-deployment.md
│   └── 09-final-project-review.md
├── netlify.toml
├── vercel.json
├── package.json
├── tsconfig.json
└── vite.config.ts
```

Validation logic is strictly decoupled from React components so `cinValidator`, `llpinValidator`, `bulkValidator`, `normalize`, and `exportCSV` can be tested and reused independently.

---

## Getting Started

```bash
git clone https://github.com/poorvikgowda/CIN-Checker.git
cd CIN-Checker
npm install
npm run dev
```

### Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite dev server |
| `npm run typecheck` | Strict TypeScript check (`tsc -b --noEmit`) |
| `npm run lint` | Run ESLint across the repository |
| `npm run test` | Execute Vitest unit & component tests |
| `npm run test:coverage` | Run tests with V8 coverage on validators/utils/data |
| `npm run build` | Type-check and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run verify` | Run typecheck, lint, test, and build together |

---

## Deployment

### Vercel
Includes `vercel.json` configured for Vite static builds and SPA fallback. Connect the GitHub repository in Vercel and deploy with default settings (`npm run build` → `dist`).

### Netlify
Includes `netlify.toml` configured with `npm run build`, publish directory `dist`, and SPA redirect fallback. Connect the repository in Netlify to deploy.

### GitHub Pages
Set `VITE_BASE_PATH` to your repository subpath during build:

```bash
VITE_BASE_PATH=/CIN-Checker/ npm run build
```

Then publish `dist/` via GitHub Actions (`actions/deploy-pages`).

---

## Known Limitations

1. **No live MCA verification:** Format-valid IDs are not guaranteed to exist, be active, or match an official company name or listing status.
2. **Evolving MCA code mappings:** New ROC offices or classification codes introduced by MCA may appear as unknown warnings until `src/data/stateCodes.ts` or `src/data/companyTypes.ts` is updated.
3. **No NIC description lookup:** The 5-digit industry code is structurally validated as numeric; a full NIC-2004/2008 dictionary is intentionally excluded to keep the client bundle lightweight.
4. **Company class nuances:** `PTC` and `OPC` conventions have evolved across Companies Act 1956/2013 filings; secondary sources also vary on `FLC`. Verify legal class in official MCA master data.
5. **Batch cap:** Processing is capped at 1,000 identifiers per run for responsive UI rendering.

---

## Research References

- Ministry of Corporate Affairs (MCA), Government of India — [https://www.mca.gov.in](https://www.mca.gov.in)
- FileSure — [https://filesure.in](https://filesure.in)
- Wikipedia — Corporate Identity Number (India)
- Publicly documented MCA ROC decentralization & state code transition summaries (`OR`→`OD`, `TG`→`TS`, `UR`/`UA`→`UT`, `CT`, and regional sub-ROCs `PN`, `TZ`, `DC`, `MR`, `ME`, `UW`, `WR`).

---

## Verification

Run all checks together with `npm run verify`:

- `npm run typecheck` — Strict TypeScript (`tsc -b --noEmit`)
- `npm run lint` — ESLint (0 errors, 0 warnings)
- `npm run test:coverage` — 34/34 Vitest unit and component tests passing (100% statement/function/line coverage across `src/data`, `src/utils`, and `src/validators`)
- `npm run build` — Production Vite bundle emitted to `dist/`

## AI-Assisted Development Disclosure

This application was developed with AI engineering assistance (architecture planning, implementation, test authoring, automated checks, and code/accessibility audit). Structured development logs covering each phase live in [`ai-chats/`](./ai-chats/README.md), where genuine, unedited external AI conversation exports can also be added.
