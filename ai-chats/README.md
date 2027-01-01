# AI Chats & Development Logs

> **Important disclosure:** The numbered Markdown files in this folder (`01-*.md` through `09-*.md`) are **structured development logs and decision summaries** written directly from the actual engineering session used to build this repository. They are **not** fabricated ChatGPT transcripts, fake share links, or official raw browser-extension exports.
>
> To satisfy full auditability, you can keep these summaries as an index and place your **genuine, unedited raw conversation exports** (from ChatGPT or any other AI tool) directly inside this folder alongside or replacing them.

## Contents

| File | Topic |
| :--- | :--- |
| [`01-project-planning-and-requirements.md`](./01-project-planning-and-requirements.md) | Assignment scope, tech stack choices, architecture, and constraints |
| [`02-cin-and-llpin-structure-and-validation-logic.md`](./02-cin-and-llpin-structure-and-validation-logic.md) | Research findings for CIN/LLPIN rules, state/ROC codes, and company types |
| [`03-frontend-development.md`](./03-frontend-development.md) | Design system, theme tokens, layout, and component breakdown |
| [`04-validation-results-and-error-handling.md`](./04-validation-results-and-error-handling.md) | Structured errors, non-fatal warnings, verification honesty, and detail drawer |
| [`05-bulk-validation-search-and-filters.md`](./05-bulk-validation-search-and-filters.md) | Multi-line parsing, duplicate detection, batch limit, search, filters, and sorting |
| [`06-csv-export.md`](./06-csv-export.md) | RFC 4180 CSV escaping, formula-injection guard, and filtered export UX |
| [`07-testing-and-bug-fixing.md`](./07-testing-and-bug-fixing.md) | Vitest/RTL test suite, coverage results, and bugs found and fixed |
| [`08-github-and-vercel-deployment.md`](./08-github-and-vercel-deployment.md) | `.gitignore`, GitHub push, Vercel/Netlify/GitHub Pages prep, and what still needs manual setup |
| [`09-final-project-review.md`](./09-final-project-review.md) | Independent code/accessibility audit, known limitations, and current status |

## Adding Raw AI Conversation Exports

When exporting conversations with a browser extension or built-in export tool:

1. Save raw files in `.md` (or `.json`/`.html`/`.pdf`) inside `ai-chats/`.
2. Keep prompts, tool outputs, and responses unedited.
3. Prefer clear names such as `raw-01-planning-export.md` so reviewers can easily distinguish raw transcripts from the topic summaries above.
