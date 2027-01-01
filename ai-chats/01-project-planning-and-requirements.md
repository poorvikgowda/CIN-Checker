# 01 — Project Planning and Requirements

> **Note:** This is a genuine development decision log summarized from the actual FileSure CIN Checker build session. It is not a raw ChatGPT export.

## Assignment Goal

Build a production-quality, client-side **CIN and LLPIN Checker** for the FileSure developer take-home assignment (`https://filesure.in`). Target users include Chartered Accountants, Company Secretaries, lawyers, finance professionals, business owners, and compliance teams who routinely need to check batches of Indian corporate identifiers.

For every identifier pasted (one per line), the app needs to show:

1. Whether the format is valid or invalid.
2. Exact, specific reason(s) when invalid.
3. Entity type (`Company` or `LLP`).
4. Listed or unlisted status (where encoded).
5. State / Union Territory / ROC jurisdiction (where encoded).
6. Year of incorporation (where encoded).
7. Company classification (where reliably identifiable).
8. 5-digit industry classification code (NIC).
9. Explicit verification scope (`Format validated only` — never claiming live MCA verification).

## Key Engineering Decisions

- **No backend or external API:** The assignment works fully offline/client-side with zero database, API keys, or server telemetry. All identifiers stay inside the user's browser.
- **Tech stack:**
  - React 19 + TypeScript 5.8 (`strict: true`, `noUncheckedIndexedAccess: true`)
  - Vite 6 for fast dev/build tooling
  - Tailwind CSS v4 (`@tailwindcss/vite`) for utility styling without extra config clutter
  - Lucide React for clean, consistent icons
  - Vitest + React Testing Library + `jsdom` + V8 coverage
  - ESLint 9 + Prettier 3
- **Minimal dependencies:** Avoided heavy UI kits, state managers, or table libraries because React state/memos and clean modular components handle up to 1,000 rows smoothly.
- **Decoupled architecture:** Kept all validation, normalization, mapping, and CSV logic outside React components so the core engine can be unit tested independently and explained clearly during an interview:
  - `src/types/index.ts` — shared TypeScript types
  - `src/data/` — state/ROC codes, company types, and illustrative sample inputs
  - `src/utils/` — input normalization and CSV serialization/download
  - `src/validators/` — independent `cinValidator.ts`, `llpinValidator.ts`, and `bulkValidator.ts`
  - `src/components/` — focused UI components
  - `src/hooks/` — `useTheme.ts` and `useToast.ts`

## Planning Challenge & Resolution

- **Starting point:** The workspace folder (`filesure-cin-checker`) started empty. After confirming Node (`v24.18.0`) and npm (`11.16.0`) were available, all config files (`package.json`, `tsconfig*.json`, `vite.config.ts`, `eslint.config.js`, `.prettierrc`, `.gitignore`, `index.html`, `public/favicon.svg`) were created cleanly in place.
- **Dependency install environment constraint:** The first `npm install` timed out inside the network-isolated sandbox; re-running outside the sandbox installed 330 packages cleanly.
- **TypeScript setup quirk:** Initial `npm run typecheck` failed on two missing declarations (`./index.css` module typing and `process.env` in `vite.config.ts` without `@types/node`). Fixed by adding `src/vite-env.d.ts` (`/// <reference types="vite/client" />`) and switching `vite.config.ts` to Vite's built-in `loadEnv(mode, '.', 'VITE_')`.
