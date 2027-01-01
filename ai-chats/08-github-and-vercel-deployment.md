# 08 — GitHub and Vercel Deployment

> **Note:** This is a genuine development decision log summarized from the actual git and deployment preparation steps. It is not a raw ChatGPT export.

## Deployment Configuration Prepared

Three hosting targets are prepared in the repository:

1. **Vercel (`vercel.json`):** Configured for `vite` framework, build command `npm run build`, output directory `dist`, and SPA rewrite fallback to `/index.html`.
2. **Netlify (`netlify.toml`):** Configured with `command = "npm run build"`, `publish = "dist"`, and `/* -> /index.html` (`status = 200`).
3. **GitHub Pages (`vite.config.ts`):** Reads optional `VITE_BASE_PATH` via Vite `loadEnv(mode, '.', 'VITE_')`. For this repository, build with:
   ```bash
   VITE_BASE_PATH=/CIN-Checker/ npm run build
   ```
   `index.html` uses `%BASE_URL%favicon.svg` so the favicon resolves cleanly on subpaths.

## `.gitignore` Hardening

Expanded `.gitignore` before committing to ensure no build, test, secret, editor, cache, or OS artifacts enter version control:

- `node_modules/`, `.pnp/`, `.pnp.js`
- `dist/`, `dist-ssr/`, `*.tsbuildinfo`
- `coverage/`, `test-results/`, `playwright-report/`
- `.env`, `.env.*` (with `!.env.example`), `*.local`
- `logs/`, `*.log`, npm/yarn/pnpm debug logs
- `.vscode/*` (with `!.vscode/extensions.json`), `.idea/`, swap files
- `.vercel/`, `.netlify/`, `.cache/`, `.eslintcache`, Vite timestamp files
- `.DS_Store`, `Thumbs.db`, `desktop.ini`, `ehthumbs.db`

## GitHub Push (Completed)

- Repository: `https://github.com/poorvikgowda/CIN-Checker.git`
- Branch: `main`
- Initial commit: `548cf21` (`feat: initial FileSure CIN and LLPIN checker`, 48 files)
- Verified with `git status --short` before committing that `node_modules/`, `dist/`, and `coverage/` were properly excluded.
- First `git push` failed inside the network-restricted sandbox (`Could not resolve host: github.com`); retrying outside the sandbox succeeded and set up `origin/main` tracking.

## Live Deployment Status (Not Yet Executed)

Live publishing to **Vercel**, **Netlify**, or **GitHub Pages** has **not** been performed from this environment because hosting account authorization was not provided. To finish deployment:

- **Vercel:** Import `poorvikgowda/CIN-Checker` in Vercel dashboard and deploy using the detected `vercel.json` settings (`npm run build` → `dist`).
- **Netlify:** Import the same repo and deploy using `netlify.toml`.
- **GitHub Pages:** Build with `VITE_BASE_PATH=/CIN-Checker/ npm run build` and publish `dist/` via GitHub Actions (`actions/deploy-pages`).
