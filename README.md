# HORIZON — Explainable Compatibility & People-Discovery Concept

**HORIZON** is an art-directed concept overview and playable sandbox web application for a non-dating, non-gender-biased university peer-discovery platform. Instead of photos, swiping, or compatibility percentages, HORIZON explains *why* two students might connect as friends, study partners, project collaborators, or deep-conversation peers based on values, lived reflections, stance reasoning, stress rhythms, and practical schedules.

> **Project Status — Concept in Development + Playable Sandbox Demo**
> - **In the demo (playable now, no signup):** 31 fictional Horizon Demo University profiles, the 3-Act conversational assessment (Act 1 original MBTI-style sketch + Act 2 Guide + Act 3 consent review), a deterministic **Python FastAPI + spaCy** 6-stage signal and matching engine (with precomputed `/demo-data/` snapshots so seeded personas work with the backend OFF), `/demo/intro` walkthrough, Top-3 reveal, What-If Lab, Tour mode, simulated peer chat, and zero-persistence privacy guarantees.
> - **Planned (not built yet):** Verified `.edu` university email sign-in, persistent database storage & account deletion, real student-to-student messaging, and annual server-enforced discovery cycle timestamps.

---

## Key Features

- **3-Act Conversational Assessment (`/demo/onboarding`):**
  1. **MBTI-Style Tendencies Test (Quick 20 / Full 40):** Original situational dilemmas with an *"It depends"* note and qualitative spectrum bars (*Slight / Moderate / Clear*). Explicitly labelled as not an official MBTI instrument, with per-axis *"Feels right / Not quite"* correction toggles.
  2. **The Guide:** Adaptive conversation covering 7 core themes interleaved with *Agree / Mixed / Disagree* Stance Cards weighing *why* behind each position, gentle cross-checks against Act 1, a live quote-backed *"What I'm understanding"* panel, and crisis isolation that stops assessment without storing traits.
  3. **Review & Explicit Consent:** Every extracted insight and stance defaults to private (`matching_only`) unless toggled to `quotable`.
- **Deterministic Python Signal & Matching Engine (`/backend`):**
  - English + student slang spaCy (`en_core_web_sm`) rule extractor with negation, past-vs-present, conditional, and hedge handling (no Hinglish, no LLMs, no emotion/sentiment scoring).
  - Six stages: Basic Constraints, Shared Ground, Philosophical Alignment, Complementary Dynamics (`heuristic, not proven` pairing table), Practical Fit, and Evidence Confidence.
  - Zero numeric scores or percentages in UI payloads (enforced recursively in `backend/tests/test_api.py`).
  - Optional embeddings (`fastembed` / `BAAI/bge-small-en-v1.5`) were benchmarked and **dropped** (`F1 0.308 -> 0.286`, `4/4` antonym trap false positives, ~1,187x slower); see [`docs/eval.md`](docs/eval.md).
- **Precomputed Offline Demo + What-If Lab + Simulated Chat:** All 6 seeded personas, modes, and 12 single-axis What-If presets work offline from `/public/demo-data/personas/*.json`. Custom profiles and live multi-axis edits call FastAPI with a `4s` timeout, 1 quiet retry, and `<ServiceWakingNotice />` fallback.
- **Tour Mode & Safety Guardrails:** Guided 5-step tour, *"Autofill a sample conversation"*, *"See how {name} answered"*, rule confirmation/rejection telemetry (*"Confirmed by users: x of y"*), *"Under the hood · 6 stages"*, and `<ConfirmDialog />` (1.2s hold-to-confirm before spending discovery suns).

---

## Architecture

```mermaid
flowchart LR
  Browser["Browser (sessionStorage only)"] -->|"/"| Landing["Landing (Lazy WebGL + Below-Fold)"]
  Browser -->|"/demo/*"| DemoApp["Demo Routes (/demo, /onboarding, /discover, /match, /chat)"]
  DemoApp -->|"TanStack Query (4s timeout)"| ApiClient["horizonApiClient.ts"]
  ApiClient -->|"Live /v1/*"| FastAPI["Python FastAPI + spaCy Engine (/backend)"]
  ApiClient -->|"Backend OFF / waking (6 personas)"| Snapshots["/public/demo-data/personas/*.json"]
  DemoApp -->|"Optional /api/guide & /api/chat"| Serverless["Vercel / Vite Middleware"]
  Serverless -->|"No key / timeout -> fallback"| Fallbacks["src/engine/{guide,chat}Fallback.ts"]
```

Documentation in [`docs/`](docs/):
- [`docs/architecture.md`](docs/architecture.md) — Frontend + FastAPI backend layout, offline snapshots, OpenAPI type sync
- [`docs/signal-engine.md`](docs/signal-engine.md) — Complete 37-value taxonomy (with definitions & 3 examples each), `heuristic, not proven` pairing table, and final `6/6` TS -> Python parity summary
- [`docs/privacy.md`](docs/privacy.md) — In-memory backend, zero-text logging, `matching_only` defaults, and Planned controls
- [`docs/eval.md`](docs/eval.md) — Internal English-only eval summary, embeddings DROP decision, and failure cases (full report & SVG charts in [`backend/eval/REPORT.md`](backend/eval/REPORT.md))
- [`docs/deployment.md`](docs/deployment.md) — Vercel frontend + Docker backend (Render / Railway / Fly.io / HF Spaces) + Docker Compose
- [`docs/demo-walkthrough.md`](docs/demo-walkthrough.md) — 2-minute demo walkthrough script

---

## Folder Structure

```text
├── backend/             # Python 3.12 FastAPI + spaCy Signal Engine (single source of truth)
│   ├── api/             # /health, /v1/demo/personas, /v1/analyze, /v1/match, /v1/whatif
│   ├── app/             # FastAPI app, lifespan warmup, body cap, rate limit, CORS, zero-text logs
│   ├── core/            # Settings, logging, rate limiter, security headers
│   ├── data/            # English/slang lexicons, 12 scenarios, 31 fictional seed profiles
│   ├── engine/          # signals/ (extract, modifiers, aggregate, priors) + stages/ + ranking/explain
│   ├── eval/            # 90-item English corpus, IAA, REPORT.md, SVG charts, semantic_results.json
│   ├── schemas/         # Pydantic v2 models (extra="forbid", rejects gender/photo)
│   ├── scripts/         # precompute_demo.py, export_openapi.py, generate_eval_report.py
│   ├── tests/           # pytest suite (taxonomy, IAA, extraction, aggregation, stages, API, fairness)
│   └── Dockerfile       # Slim non-root CPU-only image with en_core_web_sm baked in
├── api/                 # Optional Vercel serverless handlers (/api/guide, /api/chat)
├── docs/                # Architecture, signal engine, privacy, evaluation, deployment guides
├── public/demo-data/    # Precomputed JSON bundles for the 6 seeded personas (backend-OFF mode)
├── src/
│   ├── app/             # Router (App.tsx), QueryClientProvider, DemoShell, DemoNavSidebar
│   ├── components/ui/   # ConfirmDialog, ServiceWakingNotice, OrbAvatar, EvidenceChip, etc.
│   ├── data/            # Seeded fictional cohort data, MBTI items, Guide sample scripts
│   ├── engine/          # Non-matching helpers only (guide/chat fallbacks, profileBuilder, whatIfPresets)
│   ├── features/        # Feature-isolated components: landing/, assessment/, demo/, chat/
│   ├── lib/             # Zustand store, horizonApiClient, horizonMappers, capabilities hook
│   ├── pages/           # Route entry pages including NotFoundPage
│   ├── server/          # Shared Zod guards and optional LLM adapters for /api/guide & /api/chat
│   └── types/           # Domain types + OpenAPI-generated src/types/api.generated.ts
├── docker-compose.yml   # Local backend + frontend stack
├── Makefile             # Unified frontend + backend commands
├── vercel.json          # SPA rewrites (excluding /api/ & /demo-data/), CSP, security headers
└── package.json
```

---

## Quick Start

### Option A: Frontend Only (Backend OFF — 6 seeded personas work from `/demo-data/`)

Requires **Node `>= 20.19.0`** (`.nvmrc` pins `24`):

```bash
npm ci
npm run dev      # http://127.0.0.1:5173/
```

### Option B: Full Stack (Live Python Backend + Frontend)

Requires **Node `>= 20.19.0`**, **Python 3.12**, and **`uv`**:

```bash
make install
make run-backend   # http://127.0.0.1:8000/health
# In a second terminal:
VITE_API_URL=http://127.0.0.1:8000 npm run dev
```

### Option C: Docker Compose

```bash
docker compose up --build
```

### Common Commands (`Makefile`)

| Command | Purpose |
| --- | --- |
| `make check` | Run frontend + backend lint, typecheck, tests, and production build |
| `make test` | Run Vitest (`13` files, `49` tests) and pytest (`36` tests) |
| `make precompute` | Regenerate `public/demo-data/` snapshots from Python engine |
| `make eval` | Regenerate `backend/eval/REPORT.md` and SVG charts |
| `make docker-build` | Build `horizon-backend:local` container image |
| `npm run generate:api-types` | Regenerate `src/types/api.generated.ts` from `backend/openapi.json` |

---

## Environment Variables

**Backend (`backend/.env.example`):** `HORIZON_ENV`, `LOG_LEVEL`, `ALLOWED_ORIGINS`, `RATE_LIMIT_PER_MINUTE`, `REQUEST_TIMEOUT_SECONDS`, `SIMILARITY_PROVIDER=rule`.

**Frontend:** Optional `VITE_API_URL` (leave empty to use precomputed snapshots for seeded personas).

**Optional `/api/guide` & `/api/chat` (`.env.example`, server-only):** `GEMINI_API_KEY` / `GOOGLE_API_KEY`, `OPENAI_API_KEY`, `ALLOWED_ORIGIN`, `HORIZON_RATE_LIMIT_PER_MIN`, `HORIZON_DAILY_LLM_CAP`. Leave keys unset to run 100% on scripted fallbacks.

---

## Honest Limitations & Roadmap

**Current Limitations**
- Heuristic rule-based engine — not psychometrically validated or ML-trained.
- Small internal English-only eval (`90` texts, `n=7` for `orientation`) and `31` fictional profiles; no Hinglish features.
- Residual pragmatic contrast miss (`ev-067`), zero-overlap paraphrase recall (`0.250`), and negation-blind token/embedding similarity (direction comes solely from explicit Agree/Disagree/Mixed choices).
- No real user accounts, persistence, photos, or person-to-person messaging.
- In-memory rate limits reset on container restart.

**Planned Next Steps**
- Verified campus SSO / `.edu` sign-in and persistent database storage with full user export & deletion.
- Larger independent evaluation corpus and longitudinal study of complementary trait pairings.
- Consent-gated peer introductions replacing simulated chat.

---

## License & Contributing

- Licensed under the [MIT License](LICENSE). Third-party attributions live in [`CREDITS.md`](CREDITS.md).
- Contributions welcome — see [`CONTRIBUTING.md`](CONTRIBUTING.md).
