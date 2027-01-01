# 03 — Frontend Development

> **Note:** This is a genuine development decision log summarized from the actual UI implementation session. It is not a raw ChatGPT export.

## Design Direction

The UI aims for a restrained, fintech / corporate-data SaaS look inspired by Linear, Stripe, and Vercel rather than a flashy dashboard template:

- Warm light-neutral page canvas (`#f8f9fb`), crisp white card surfaces (`#ffffff`), hairline borders (`#e2e8f0`).
- Deep navy/charcoal primary text (`#0f172a`), muted slate secondary labels (`#475569`, `#64748b`).
- Professional blue accent (`#1d4ed8`).
- Semantic status colors (emerald, rose, amber) **always paired with an icon and text label** so meaning never depends on color alone.
- Typography: `Inter` for UI copy and `JetBrains Mono` with `tabular-nums` for CINs, LLPINs, NIC codes, line numbers, and summary counters.
- Subtle dark mode via `.dark` class on `<html>`, persisted in `localStorage` (`src/hooks/useTheme.ts`), defaulting to light mode.

## Component Structure

| Component | Responsibility |
| :--- | :--- |
| `Header.tsx` | Sticky top bar with FileSure-inspired inline SVG mark, `CIN Checker` title, `Beta` pill, local-processing indicator, Documentation button, and theme toggle |
| `Hero.tsx` | Headline, subtitle, `Paste → Validate → Review → Export` flow line, and compact "Structural validation only" notice |
| `InputPanel.tsx` | Multi-line monospace textarea, `Load sample data`, `Clear input`, live line/character counts, `Ctrl+Enter`/`Cmd+Enter` submit shortcut, inline error/limit alerts, and loading button state |
| `EmptyState.tsx` | Pre-validation placeholder (`Your results will appear here.`) with quick button to load illustrative sample identifiers |
| `SummaryCards.tsx` | 5-card grid: Total checked, Valid format, Invalid format, Company CINs (listed/unlisted split), and LLPINs (plus unrecognized count) |
| `StateDistribution.tsx` | Compact horizontal bar summary showing top 6 recognized CIN state/ROC codes (explicitly excluding LLPINs) and flagging historical codes |
| `ResultsTable.tsx` | Search/filter/sort toolbar, desktop table (`md+`), and stacked mobile card layout (`< md`) |
| `StatusBadge.tsx` | Accessible icon + text status pills (`Valid`, `Valid · Warning`, `Invalid`) |
| `ResultDetails.tsx` | Slide-over detail drawer showing 6-segment CIN breakdown, errors, warnings, decoded fields, copy buttons, and Escape/Tab focus management |
| `DocsModal.tsx` | Accessible modal explaining CIN/LLPIN formats, configured code counts, privacy, and verification limitations |
| `Footer.tsx` | Disclaimer and links to `https://filesure.in` and `https://www.mca.gov.in` |

## Responsive Strategy

- Container centered with `max-w-[1200px]`, fluid `px-4 sm:px-6` padding.
- Desktop (`md+`): full scrollable data table with `min-w-[940px]` and custom hairline scrollbar (`.table-scroll`).
- Mobile (`< 768px`): switches cleanly to vertical result cards (`<article>`) with wrapped monospace IDs, compact 2-column decoded metadata, inline first-error preview, and full-width touch-friendly action buttons.
- Header hides secondary text (`Processed locally` badge on `< md`, `Documentation` label on `< sm`) so small widths (`375px` / `390px`) do not crowd or clip.

## Styling Challenge Found During Review

In Tailwind CSS v4, setting `style={{ borderColor: 'var(--border-subtle)' }}` on a `divide-y` parent does **not** reliably color child row borders (they fall back to `currentColor`). Replaced with explicit `divide-[var(--border-subtle)]` utility classes in `ResultsTable.tsx` and `ResultDetails.tsx`.

## Note on Visual Inspection

Automated live visual browser review via `chrome_devtools` could **not** run in this environment because Chrome remote debugging was not enabled (`DevToolsActivePort` missing). Visual layout checks at `375px`, `390px`, `768px`, `1024px`, and `1440px` remain a manual verification item for the repository owner.
