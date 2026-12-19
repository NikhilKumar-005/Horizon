# Architecture Overview

HORIZON is structured as a static single-page React + TypeScript application paired with two optional Vercel Node serverless functions (`/api/guide` and `/api/chat`). No backend database is used in this demo release; all session state lives strictly in browser `sessionStorage`.

## System Diagram

```mermaid
flowchart TB
  User["Browser (Visitor Session)"] -->|"Route /"| Landing["LandingPage + Lazy LandingBelowFold + Lazy HeroCanvas (Three.js)"]
  User -->|"Route /demo/*"| Demo["Lazy Demo Routes (/demo, /onboarding, /discover, /match/:id, /chat/:id)"]
  Demo <-->|"sessionStorage only"| Store["Zustand Store (src/lib/demoStore.ts)"]
  Demo -->|"Local TypeScript Evaluation"| Engine["6-Stage Explainable Engine (src/engine/*)"]
  Demo -->|"POST /api/guide (4s client abort)"| ApiGuide["api/guide.ts + httpGuard (Zod / CORS / Rate Limit)"]
  Demo -->|"POST /api/chat (4s client abort)"| ApiChat["api/chat.ts + httpGuard (Zod / CORS / Rate Limit)"]
  ApiGuide -->|"No key / timeout / error -> fallback: true"| FallbackGuide["src/engine/guideFallback.ts"]
  ApiChat -->|"No key / timeout / error -> fallback: true"| FallbackChat["src/engine/chatFallback.ts"]
  ApiGuide -.->|"Optional server env key"| LLM["Gemini / OpenAI"]
  ApiChat -.->|"Optional server env key"| LLM
```

## Key Directories

- `src/app/` — Router entry (`App.tsx` with `React.lazy` demo splits and `RouteErrorBoundary`), `DemoShell`, and sidebar chrome.
- `src/features/` — Isolated feature folders (`landing`, `assessment`, `demo`, `chat`). ESLint enforces `no-restricted-imports` so features do not cross-import directly; shared helpers live in `src/components/ui/`, `src/lib/`, and `src/engine/`.
- `src/engine/` — Pure TypeScript matching pipeline, explanation builder, profile builder, What-If simulator, and scripted offline fallbacks.
- `src/data/` — 31 fictional Horizon Demo University students (6 login personas + 25 pool students), original 40-item MBTI-style scenario inventory, and scripted Guide/autofill data.
- `src/server/` & `api/` — Shared Zod request schemas (`schemas.ts`), HTTP security/rate-limit middleware (`httpGuard.ts`, `corsAndRateLimit.ts`), and provider adapters (`guideHandler.ts`, `chatHandler.ts`). Zero `VITE_` secrets exist; the Vite dev server mirrors the same `/api/*` middleware during `npm run dev`.

## Code Splitting & Performance

- The root landing bundle excludes demo pages, matching engine modules, and pool student supplements (`index-*.js`: `~77.6 kB` minified / `~25.7 kB` gzip).
- Below-the-fold landing sections (`LandingBelowFold.tsx`) and both Three.js canvases (`HeroCanvas.tsx`, `PhilosophyOrbsCanvas.tsx`) load asynchronously.
- Fonts (`Instrument Serif`, `Hanken Grotesk`, `IBM Plex Mono`) are self-hosted latin subsets via Fontsource, with critical `.woff2` preloads injected at build time in `vite.config.ts`.
