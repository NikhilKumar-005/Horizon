# HORIZON — Conversational Compatibility & People-Discovery Concept

**HORIZON** is an art-directed concept overview and playable sandbox web application for a non-dating, non-gender-biased university peer-discovery platform. Instead of photos, swiping, or compatibility percentages, HORIZON explains *why* two students might connect as friends, study partners, project collaborators, or deep-conversation peers based on values, lived reflections, stance reasoning, stress rhythms, and practical schedules.

> **Project Status — Concept in Development + Playable Sandbox Demo**
> - **In the demo (playable now, no signup):** All 31 Horizon Demo University fictional profiles, the 3-Act conversational assessment (Act 1 original MBTI-style sketch + Act 2 Guide + Act 3 consent review), the client-side 6-stage explainable matching engine, Top-3 reveal, What-If Lab, Judge Mode, simulated peer chat, and strict `sessionStorage`-only session state.
> - **Planned (not built yet):** Verified `.edu` university email sign-in, persistent database storage & account deletion, real student-to-student messaging, and annual server-enforced discovery cycle timestamps.

---

## Visual Preview

<!-- Add real screenshots or GIFs before publishing if desired:
![Hero Horizon Scene](docs/media/hero-desktop.png)
![3-Act Guide Split Conversation](docs/media/guide-assessment.png)
![Match Card & What-If Lab](docs/media/what-if-lab.gif)
-->

- Landing Page (`/`): Continuous night-to-sunrise progression featuring an idle-hydrated Three.js horizon scene, animated topographic contour texture, *"Your words, not a score"* split, six-stage pipeline, interactive *"What If…"* preview, deep-linkable demo personas, and an honest *In the demo vs. Planned* breakdown.
- Demo Sandbox (`/demo/*`): Abstract two-tone orb avatars (zero photos or gender fields), 6 distinct sign-in personas (*Aarav, Meera, Kabir, Zoya, Rohan*, plus *Sam* for low-evidence handling), and a custom 3-Act onboarding path.

---

## Key Features

- **3-Act Conversational Assessment (`/demo/onboarding`):**
  1. **MBTI-Style Tendencies Test (Quick 20 / Full 40):** Original situational dilemmas with an *"It depends"* context capture note and qualitative spectrum bars (*Slight / Moderate / Clear*). Explicitly labelled as not an official MBTI instrument, with per-axis *"Feels right / Not quite"* correction toggles.
  2. **The Guide:** Adaptive conversation covering 7 core themes interleaved with *Agree / Mixed / Disagree* Stance Cards that weigh *why* behind each position, gently cross-checks contradictions with Act 1, renders a live quote-backed *"What I’m understanding"* constellation panel, and halts immediately on crisis language without storing traits.
  3. **Review & Explicit Consent:** Every extracted insight and stance defaults to private (`matching_only`) unless toggled to `quotable`.
- **6-Stage Explainable Matching Engine (`src/engine/`):** Evaluates Basic Constraints, Shared Ground, Philosophical Alignment (reasoning + stances), Complementary Dynamics, Practical Fit, and Evidence Confidence. All claims link back to `"from your answers"` proof chips (paraphrased when private).
- **What-If Simulation Lab & Simulated Chat:** Shift stress coping, communication rhythm, or goals on `/demo/match/:id` to see live Top-3 reordering; open `/demo/chat/:id` with starter chips backed by `/api/chat` or an intent-branching offline script.
- **Judge Mode & Safety Guardrails:** Toggle **Judge mode** for a guided 5-step tour, *"Autofill a sample conversation"*, *"See how {name} answered"* drawers, and *"Under the hood · 6 stages"*. Critical actions use `<ConfirmDialog />` (safe action focused first, `Esc` cancels cleanly, 1.2s **hold-to-confirm** before spending discovery suns).

---

## Architecture

```mermaid
flowchart LR
  Browser["Browser (sessionStorage only)"] -->|"/"| Landing["Landing (Lazy WebGL + Below-Fold Split)"]
  Browser -->|"/demo/*"| DemoApp["Lazy Demo Routes (/demo, /onboarding, /discover, /match, /chat)"]
  DemoApp --> Engine["6-Stage Matching Engine (TypeScript, client-side)"]
  DemoApp -->|"POST /api/guide (4s abort timeout)"| GuideApi["api/guide.ts + httpGuard"]
  DemoApp -->|"POST /api/chat (4s abort timeout)"| ChatApi["api/chat.ts + httpGuard"]
  GuideApi -->|"Fallback: offline scripted Guide"| ScriptedG["src/engine/guideFallback.ts"]
  ChatApi -->|"Fallback: offline scripted persona"| ScriptedC["src/engine/chatFallback.ts"]
  GuideApi -.->|"Optional Server Key"| LLM["Gemini / OpenAI"]
  ChatApi -.->|"Optional Server Key"| LLM
```

Deep-dive documentation lives in [`docs/`](docs/):
- [`docs/architecture.md`](docs/architecture.md) — Routing, lazy chunk splits, and dev/Vercel API architecture
- [`docs/engine.md`](docs/engine.md) — Six matching stages, weighting, diversity selection, and confidence safeguard
- [`docs/privacy.md`](docs/privacy.md) — Demo `matching_only` privacy model vs. planned production model
- [`docs/demo-walkthrough.md`](docs/demo-walkthrough.md) — 2-minute evaluator/judge walkthrough script

---

## Tech Stack

- **Frontend:** React 18, TypeScript (`strict`), React Router, Vite 6, Tailwind CSS v4
- **3D & Motion:** Three.js, React Three Fiber, `@react-three/postprocessing` (desktop Bloom only), custom GLSL shaders, GSAP + ScrollTrigger, Lenis (desktop smooth wheel), Framer Motion
- **State & Validation:** Zustand (`sessionStorage` persist + 20-minute idle auto-reset), Zod v4
- **Fonts:** Self-hosted latin subsets (`Instrument Serif`, `Hanken Grotesk`, `IBM Plex Mono` via Fontsource; see [`CREDITS.md`](CREDITS.md))
- **Tooling:** Vitest, ESLint 10 (enforcing cross-feature isolation), Prettier, Vercel Serverless Functions

---

## Folder Structure

```text
├── api/                 # Vercel serverless handlers (/api/guide, /api/chat)
├── docs/                # Architecture, engine spec, privacy model, judge walkthrough
├── public/              # favicon.svg, PNG icons, og-image.png, robots.txt, sitemap.xml
├── src/
│   ├── app/             # Router (App.tsx), DemoShell, DemoNavSidebar
│   ├── components/ui/   # ConfirmDialog, RouteErrorBoundary, OrbAvatar, EvidenceChip, etc.
│   ├── data/            # Seeded fictional cohort chunks (students/, depth/), MBTI scenarios, scripted Guide data
│   ├── engine/          # 6-stage matching modules, ranker, explanation, profileBuilder, fallbacks + unit tests
│   ├── features/        # Feature-isolated components: landing/, assessment/, demo/, chat/
│   ├── lib/             # Zustand session store slices, API clients (4s timeout), capabilities hook + tests
│   ├── pages/           # Route entry pages including NotFoundPage
│   ├── server/          # Zod schemas, CORS/rate-limit/daily-cap guard, Gemini/OpenAI adapters + tests
│   ├── styles/          # CSS tokens and global utilities
│   └── types/           # Core TypeScript domain types
├── .env.example         # Documented optional server-only environment variables
├── vercel.json          # SPA rewrites, strict CSP, and security headers
└── package.json
```

---

## Quick Start

Requires **Node `>= 20.19.0`** (pinned at `24` in `.nvmrc`):

```bash
git clone <your-horizon-repo-url>
cd horizon
npm ci
npm run dev      # Starts Vite + local /api/guide & /api/chat middleware at http://127.0.0.1:5173/
```

No `.env` file or API keys are needed to run everything locally — offline scripted fallbacks activate automatically when no server LLM key is set.

### Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run local dev server + `/api/*` middleware on `127.0.0.1:5173` |
| `npm run build` | Run `tsc -b` + production bundle into `dist/` |
| `npm run preview` | Preview built `dist/` static assets locally |
| `npm run typecheck` | Type-check all TypeScript files (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across project (includes cross-feature boundary checks) |
| `npm test` | Run Vitest unit & security test suite (`14` files, `62` tests) |
| `npm run format` | Format source files with Prettier |

---

## Environment Variables & Security

Copy `.env.example` only if deploying with optional LLM enhancement:

| Variable | Scope | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` / `GOOGLE_API_KEY` | Server only | `""` | Optional Gemini Interactions key for `/api/guide` & `/api/chat` |
| `OPENAI_API_KEY` | Server only | `""` | Optional fallback OpenAI key |
| `ALLOWED_ORIGIN` | Server only | Deployment host | Comma-separated strict CORS origins (`VERCEL_URL` / production URL are auto-allowed) |
| `HORIZON_RATE_LIMIT_PER_MIN` | Server only | `25` | Per-IP 60s request cap on `/api/*` |
| `HORIZON_DAILY_LLM_CAP` | Server only | `500` | Daily instance-level request cap before automatic scripted fallback |

Never expose API keys with a `VITE_` prefix. Rate limits (`429`), validation failures (`400`/`413`), and 3.8s/4s timeouts gracefully trigger offline fallbacks without logging user messages or secrets.

---

## Deployment (Vercel)

1. Push the repository to GitHub and import it into **Vercel** (preset: **Vite**; build command `npm run build`, output `dist/` — pre-configured in [`vercel.json`](vercel.json)).
2. *(Optional)* Add `GEMINI_API_KEY` or `OPENAI_API_KEY` and `ALLOWED_ORIGIN` under **Project Settings → Environment Variables**. Leave keys unset to run 100% on scripted fallbacks.
3. Update the canonical domain placeholder (`https://horizon-matching.vercel.app`) in `index.html`, `public/robots.txt`, and `public/sitemap.xml` once your domain is live.
4. `vercel.json` handles SPA rewrites for deep links (`/demo`, `/demo?persona=meera`, `/demo/match/:id`, `/demo/chat/:id`), `public/` static passthrough, asset immutability, strict CSP (`script-src 'self'`), `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`.

---

## Limitations & Roadmap

**Current Limitations**
- Heuristic rule-based stage weights and keyword/semantic matching — not psychometrically validated or ML-trained.
- 31 fictional Horizon Demo University profiles; no real user accounts, photos, or person-to-person messaging.
- Ephemeral `sessionStorage` state resets when closing the tab or after 20 minutes idle.
- Server rate limit and daily cap are per serverless instance in memory (sufficient for lightweight demo protection; upgrade to Redis/KV before scaling paid API traffic).

**Planned Next Steps**
- Verified campus SSO / `.edu` sign-in and persistent database storage with full user export & deletion.
- Longitudinal validation of complementary trait matching across real student cohorts.
- Consent-gated peer introductions replacing simulated chat.

---

## License & Contributing

- Licensed under the [MIT License](LICENSE). Third-party font and library attributions live in [`CREDITS.md`](CREDITS.md).
- Contributions welcome — see [`CONTRIBUTING.md`](CONTRIBUTING.md).
