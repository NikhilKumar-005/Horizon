# Deployment Guide

HORIZON deploys cleanly as two lightweight pieces:
- **Frontend:** Static Vite build (`dist/`) on **Vercel** (includes precomputed `/demo-data/` snapshots so all 6 seeded personas work even when the backend is offline or sleeping).
- **Backend:** Containerized CPU-only FastAPI service (`backend/Dockerfile`) on **Render** (recommended free/low-cost Docker host; also works identically on Railway, Fly.io, or Hugging Face Spaces Docker).

## 1. Backend on Render (Docker)

1. Connect the repository and create a **Web Service** with:
   - **Runtime:** `Docker`
   - **Root Directory:** `backend`
   - **Dockerfile Path:** `./Dockerfile`
   - **Health Check Path:** `/health`
2. Set environment variables:

| Variable | Value | Purpose |
| --- | --- | --- |
| `HORIZON_ENV` | `production` | Production logging and sanitized error mode |
| `LOG_LEVEL` | `INFO` | Metadata-only logs (zero user text logged) |
| `ALLOWED_ORIGINS` | `https://your-app.vercel.app` | Strict comma-separated CORS allowlist |
| `RATE_LIMIT_PER_MINUTE` | `60` | Per-IP sliding-window request limit |
| `REQUEST_TIMEOUT_SECONDS` | `4.0` | Hard per-request execution ceiling |
| `SIMILARITY_PROVIDER` | `rule` | Deterministic rule provider (embeddings dropped) |

3. **Cold-start warm-up:** On startup, FastAPI's lifespan handler loads `en_core_web_sm` and caches signals for the 31 immutable seeded profiles once. Free-tier hosts that sleep after inactivity can trigger a `4s+` cold start; optionally configure a lightweight `GET /health` keep-warm ping every 10–14 minutes. Meanwhile, the frontend automatically falls back to `/demo-data/personas/*.json` for seeded personas and displays `<ServiceWakingNotice />` with a retry button for custom profiles.

## 2. Frontend on Vercel

1. Import the repository with preset **Vite** (`npm run build`, output `dist/`). [`vercel.json`](../vercel.json) already excludes `/demo-data/` and `/api/` from SPA rewrites.
2. Set `VITE_API_URL=https://your-backend-service.onrender.com` (no trailing slash).
   - **CSP note:** [`vercel.json`](../vercel.json) restricts `connect-src 'self'`. When calling a cross-origin `VITE_API_URL`, add that backend origin to `connect-src` in `vercel.json` (e.g., `connect-src 'self' https://your-backend-service.onrender.com`), **or** leave `VITE_API_URL` empty and add a Vercel rewrite for `/v1/:path*` to your backend URL so requests remain same-origin.
3. Optional: leave `GEMINI_API_KEY` and `OPENAI_API_KEY` unset to run `/api/guide` and `/api/chat` 100% on scripted offline fallbacks.

## 3. Local Docker Compose

```bash
docker compose up --build
```

- Backend: `http://localhost:8000/health`
- Frontend: `http://localhost:5173/demo` (wired to `VITE_API_URL=http://localhost:8000`)

## 4. Regenerating Precomputed Snapshots & API Types

Whenever backend seed data, matching logic, or API schemas change:

```bash
make precompute
cd backend && .venv/bin/python -m scripts.export_openapi && cd ..
npm run generate:api-types
```

CI (`.github/workflows/ci.yml`) fails automatically if `backend/openapi.json` and `src/types/api.generated.ts` drift out of sync.
