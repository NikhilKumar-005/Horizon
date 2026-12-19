# HORIZON Pre-Release Cleanup & Deployment Report (`cleanup/pre-release`)

**Branch:** `cleanup/pre-release`  
**Backup preserved:** Git tag `pre-cleanup` (`f418b27`), branches `main` & `nikhil-dev` untouched, outside archive `/home/nikhil/Documents/horizon-pre-cleanup-backup.zip` (`105M`).

---

## Before vs. After Comparison (Phase 0 -> Phase 5)

| Metric | Phase 0 Baseline | Phase 5 Verified Final | Notes |
| --- | --- | --- | --- |
| Non-`node_modules` / non-`.git` files in working tree | `3,931` files (`Design related Repos/` 131M, `.{agent,gemini,opencode}/`, `.venv/`, etc.) | `184` files | Legacy V1 Python/`/web` preserved cleanly on `nikhil-dev` & `pre-cleanup` |
| Files in `src/` / `api/` exceeding 300 lines | Monoliths up to `1,281` lines | **`0` files** | Split UI/store/engine/server/seed modules cleanly |
| Circular dependencies (`madge`) | Untested baseline | **`0` cycles** (`142` files scanned) | Enforced cleanly across feature boundaries |
| Production runtime deps (`package.json`) | `12` runtime (`9` dev) | `14` runtime (`14` dev) | Dropped unused `@react-three/drei` & `postprocessing`; added `zod` + 3 self-hosted Fontsource font packages; upgraded `react-router-dom` |
| `npm audit --omit=dev` (production deps) | High/Moderate on `react-router` | **`0` vulnerabilities** | Remaining `6` advisories live strictly in dev-only `vitest` / `vite-node` |
| Eager entry JS chunk (`index-*.js`) | `490.00 kB` raw | **`77.65 kB` (`25.67 kB` gzip)** | **`-84.2%`** via lazy `/demo/*` routes, lazy `LandingBelowFold`, and persona-only showcase import |
| Source maps in public build | Implicit default | Disabled (`sourcemap: false`) | Verified clean production `dist/` |
| Automated unit tests (`vitest run`) | `12` files / `57` tests (`1.44s`) | **`14` files / `62` tests (`~1.5s`)** | Added Zod, CORS, rate-limit, daily-cap, non-PII logging tests (`httpGuard.test.ts`) |
| Fresh-clone `npm ci` + `tsc -b && vite build` | `3.66s` / `7.93s` (`landing/`) | **`4.51s` / `10.95s` total (`4.92s` Vite build)** | Verified in fresh clone directory |
| Mobile Lighthouse: `/` (Landing) | *Pre-Phase 3 baseline: Perf `60` (`TBT 34.7s`, `LCP 3.0s`, font render block `935ms`)* | **Perf `93`, A11y `100`, BP `100`, SEO `100`** | `FCP 0.8s`, `CLS 0`, `TBT 180ms`, `Speed Index 1.4s`, `LCP 2.8s` (simulated 4G throttling) |
| Mobile Lighthouse: `/demo` | *Pre-Phase 3 baseline: Perf `89` (`LCP 3.0s`, font render block `1021ms`)* | **Perf `98`, A11y `100`, BP `100`, SEO `100`** | `FCP 1.5s`, `LCP 1.5s`, `CLS 0`, `TBT 130ms`, `Speed Index 1.6s` |
| Tracked or leaked secrets / third-party requests | `0` leaked keys | **`0` secrets, `0` external requests** | Fonts self-hosted (`@fontsource`); state strictly in `sessionStorage` |

---

## Summary of Work Completed

1. **Phase 1 — Dead Weight & Hygiene (`5be4cb7`)**
   - Removed stale reference repos, agent/editor caches, `.venv/`, superseded `DemoBridgePage.tsx`, unused exports flagged by `knip`, and legacy V1 Python/`/web` files (safely preserved on `pre-cleanup` + `nikhil-dev` + backup zip).
   - Uninstalled unused `@react-three/drei` and `postprocessing`; pinned Node `24` (`.nvmrc`); added `eslint.config.js`, `.prettierrc`, `.gitignore`, `CREDITS.md`.
2. **Phase 2 — Feature-Based Structure & Boundaries (`8eca8f6`)**
   - Promoted deployable Vite/React app to repository root with `@/` path aliases (`tsconfig.json`, `vite.config.ts`).
   - Reorganized into `src/app/`, `src/components/ui/`, isolated `src/features/{landing,assessment,demo,chat}/`, `src/engine/`, `src/data/{students,depth}/`, `src/lib/`, `src/pages/`, `src/server/`, `api/`, ensuring `0` files > 300 lines and ESLint `no-restricted-imports` enforcement across feature folders.
3. **Phase 3 — Deployment Readiness & Hardening (`23ac36a`..`ef7b982`)**
   - Lazy-loaded `/demo/*` routes + `LandingBelowFold`, added `NotFoundPage` (`*`) and `RouteErrorBoundary`, set `build.sourcemap: false`.
   - Added `zod` request schemas (`src/server/schemas.ts`), 32 KB body caps, `POST`/`OPTIONS` enforcement, strict CORS origin allowlisting, per-IP sliding-window rate limits, daily LLM cap guard, ~3.8s server timeout & non-PII JSON audit logs (`src/server/httpGuard.ts`, `corsAndRateLimit.ts`), plus `.env.example`.
   - Configured `vercel.json` (SPA rewrites passing `public/` & `api/` through, strict CSP `script-src 'self'`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`), generated `public/` favicon set, `og-image.png`, `robots.txt`, `sitemap.xml`, and self-hosted critical `.woff2` preloads.
   - Verified Playwright E2E across deep links, `/non-existent` 404, privacy/storage checks, all 6 personas + *Sam* safeguard, `ConfirmDialog` `Esc` & 1.2s press-and-hold, 2-discovery lock & reset, What-If Lab, offline `/api/chat` scripted fallback, and `390x844` mobile onboarding.
4. **Phase 4 — Documentation & GitHub Templates (`e75010c`)**
   - Added root [`README.md`](README.md), [`docs/architecture.md`](docs/architecture.md), [`docs/engine.md`](docs/engine.md), [`docs/privacy.md`](docs/privacy.md), [`docs/demo-walkthrough.md`](docs/demo-walkthrough.md), MIT [`LICENSE`](LICENSE), [`CONTRIBUTING.md`](CONTRIBUTING.md), [`.github/workflows/ci.yml`](.github/workflows/ci.yml), issue/PR templates, `.editorconfig`, and `.gitattributes`.
5. **Phase 5 — Fresh-Clone Verification**
   - Cloned `cleanup/pre-release` to an isolated temporary directory; `npm ci`, `npm run typecheck`, `npm run lint`, `npm test` (`14` files, `62` tests), `npm run build`, and `vite preview` Chromium route click-through all succeeded cleanly with zero errors.

---

## Next Commands for You (Push, Merge & Vercel Deploy)

```bash
# 1. Push cleanup/pre-release to origin cleanly for PR review
git push -u origin cleanup/pre-release

# 2. Or merge into main after review (optional)
git checkout main
git merge --no-ff cleanup/pre-release
git push origin main

# 3. Deploy to Vercel (connect GitHub repo OR use Vercel CLI):
#    - Framework Preset: Vite (reads vercel.json automatically)
#    - Optional server-only env vars in Vercel Project Settings -> Environment Variables:
#        GEMINI_API_KEY, ALLOWED_ORIGIN=https://<your-domain>
#      (Leave keys unset to run cleanly on offline scripted fallbacks.)
```
