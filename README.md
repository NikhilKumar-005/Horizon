# HORIZON — Campus Compatibility Discovery Platform

HORIZON is a university-centered, non-gender-biased people-discovery web application that helps students find meaningful friends, study partners, project collaborators, creative partners, and peer mentors through deeper compatibility — **without photos, popularity feeds, swiping, or numeric scores**.

---

## Core Design Principles

1. **Similarity ≠ Compatibility**: Two students can share hobbies yet clash in values, conflict resolution, or communication rhythms. HORIZON evaluates shared interests alongside values, goal complementarity, coping dynamics, and practical schedules.
2. **Zero Score Leakage to Users**: All compatibility mathematics, dimension weights, and rankings stay strictly server-side (`compatibility/*`). User-facing APIs and the Next.js UI never return or display numeric scores, percentages, or rank positions.
3. **Evidence-Grounded Match Cards**: Each match card presents qualitative explanations grounded only in shared/verified reflections:
   - Shared Ground
   - Aligned Perspectives
   - Complementary Dynamics & Differences Worth Exploring
   - Practical Readiness
   - Thoughtful Conversation Starters
   - A shared life lesson (only when the owner explicitly enables it and permits showing that section on cards)
   - A plain-language **"How much we know"** note
4. **Rule-Based Conversational Onboarding & Privacy Controls**: Questions adapt deterministically via a JSON question bank (`backend/onboarding_bank.json`) without any LLM/AI. Every optional question is skippable with zero penalty, and every profile section has independent **"Use for matching"** and **"Show on match cards"** switches.
5. **Intentional Discovery Limits**: Each student receives **2 discovery opportunities per year** (persisted in SQLite `discovery_runs` and enforced server-side), returning up to **3 matches** per run. After the second use, discovery locks until exactly 1 year after the second run.

---

## Architecture & Database Schema

- **Matching Engine (`compatibility/*`)**: Deterministic Python engine (`dimensions.py`, `scorer.py`, `explainer.py`, `mbti.py`, `context_weights.py`) — single source of truth for scoring and explanation generation.
- **Backend (`server.py`, `backend/*`)**: FastAPI + SQLAlchemy 2.x + SQLite (`horizon.db` by default).
  - `users` (`id`, `university_email` unique, `display_name`, `university`, `campus`, `department`, `is_demo_account`, `created_at`)
  - `sessions` (`id`, `token_hash`, `user_id`, `created_at`, `expires_at` — `httpOnly` cookie auth)
  - `auth_challenges` (`id`, `university_email`, `display_name`, `code`, `created_at`, `expires_at`, `consumed_at` — demo verification code `123456`)
  - `profiles` (`user_id`, `profile_json` = serialized `UnifiedProfile`, `assessment_state_json`, `updated_at`)
  - `privacy_settings` (`user_id`, `section_name`, `use_for_matching`, `show_on_match_cards`, `updated_at`)
  - `discovery_runs` (`id`, `user_id`, `mode`, `created_at`, `results_json`)
  - `saved_matches` (`user_id`, `matched_user_id`, `mode`, `discovery_run_id`, `created_at`)
- **Frontend (`/web`)**: Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui primitives + Framer Motion (`reducedMotion="user"`) + TanStack Query, typed via `openapi-typescript` from FastAPI's OpenAPI schema (`web/src/lib/api-types.ts`). Design spec lives in [web/DESIGN.md](web/DESIGN.md).
- **Developer Lab (`/lab`)**: Legacy internal diagnostics UI and `/api/lab/*` endpoints are disabled (`404`) unless `HORIZON_LAB=1`.

---

## Quick Start (One Command Each)

### 0. Install dependencies (first-time setup)
```bash
# Backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Frontend
cd web && npm install && cd ..
```

### 1. Seed the 25 demo accounts (Horizon University)
```bash
.venv/bin/python -m scripts.seed_demo
# To wipe & re-seed demo accounts:
# .venv/bin/python -m scripts.seed_demo --reset
```

### 2. Run the FastAPI backend (port 8000)
```bash
HORIZON_DEMO=1 .venv/bin/uvicorn server:app --reload --port 8000
```
*(Set `HORIZON_LAB=1` too if you want developer diagnostics at `/lab`.)*

### 3. Run the Next.js frontend (port 3000)
```bash
cd web && npm run dev
```
Open **http://localhost:3000** (or `http://127.0.0.1:3000`).

---

## API Endpoints

### User-Facing Endpoints (Zero Numeric Scores or Ranks)
- `GET /api/health` — Service status, allowed email domains, and `demo_mode` / `lab_enabled` flags.
- `POST /api/auth/request-code` — Validates university email domain (`HORIZON_ALLOWED_DOMAINS`, default `demo-university.edu`) and creates a demo verification challenge (`123456`).
- `POST /api/auth/verify` — Verifies code, creates/fetches user & profile, sets `httpOnly` session cookie.
- `GET /api/auth/demo-accounts` & `POST /api/auth/demo-login` — Available only when `HORIZON_DEMO=1` for signing into seeded accounts.
- `POST /api/auth/logout` — Clears session cookie and deletes session token.
- `GET /api/me` — Current user summary, onboarding completion status, opted-in modes, and discovery quota (`runs_used`, `runs_remaining`, `is_locked`, `unlock_at`).
- `GET /api/onboarding/next` — Returns next unanswered/adaptive question (or `done: true`), `"learned_summary"`, and plain-language completion guidance.
- `POST /api/onboarding/answer` — Persists an answer or skip (`"Prefer not to say"`) and returns the next adaptive question.
- `GET /api/profile` & `PATCH /api/profile` — View/update profile sections and per-section privacy switches (`use_for_matching`, `show_on_match_cards`).
- `DELETE /api/profile/data` — Clears profile reflections, onboarding state, privacy overrides, and saved matches (preserves discovery quota).
- `DELETE /api/account` — Permanently deletes the account and all associated rows.
- `POST /api/discover` — Runs compatibility matching for a selected opted-in mode (enforces the 2-use / 1-year rule server-side) and saves up to 3 matches.
- `GET /api/discover/latest` — Returns the latest saved discovery run (rehydrated against owners' current `show_on_match_cards` settings; never spends a discovery).
- `GET /api/matches`, `POST /api/matches`, `DELETE /api/matches/{matched_user_id}` — Manage saved match cards.

### Developer Lab Endpoints (Hidden unless `HORIZON_LAB=1`)
- `GET /lab`, `GET /api/lab/profiles`, `GET /api/lab/profiles/{profile_id}`, `GET /api/lab/modes`, `POST /api/lab/evaluate`, `GET /api/lab/rank/{user_id}`, `GET /api/lab/top/{user_id}`, `GET /api/lab/mbti/questions`, `POST /api/lab/mbti/score`.

---

## Automated Tests & Benchmark

```bash
# Backend + Engine + API tests (42 tests)
.venv/bin/pytest -v

# CLI heuristic benchmark (24 synthetic candidates against Alex Chen in project_collaborator mode)
.venv/bin/python run_experiment.py

# End-to-end Playwright smoke test (in /web)
cd web && npm run build && NO_PROXY=127.0.0.1,localhost npm run test:e2e
```

---

## 25-Profile Benchmark Summary

Running `python run_experiment.py` evaluates all 24 synthetic candidates against **Alex Chen** (INTJ, CS student, opted into `friendship`, `project_collaborator`, and `study_partner`) using mode **`project_collaborator`**.

> **Note:** All compatibility and confidence scores below are **heuristic and unvalidated**, produced by rule-based scoring over synthetic archetypes. Candidates who have not opted into `project_collaborator` are marked `not_opted_in` with `0.0%` prior to scoring.

| Candidate | Naive Overlap | HORIZON Score | Confidence | Tier | Status |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Blake Vance [ESTP]** | 100.0% | 41.7% | 100.0% | high | BELOW THRESHOLD |
| **Charlie Moreau [INFJ]** | 0.0% | 89.6% | 100.0% | high | RECOMMENDED |
| **Dan K. [ISTJ]** | 0.0% | 59.4% | 96.4% | high | RECOMMENDED |
| **Elena Rostova [ENFP]** | 0.0% | 66.4% | 96.4% | high | RECOMMENDED |
| **Fiona Minimal [No MBTI]** | 33.3% | 0.0% | 0.0% | preliminary | not_opted_in |
| **George Sterling [No MBTI]** | 33.3% | 0.0% | 0.0% | preliminary | not_opted_in |
| **Maya Lin [INTJ]** | 0.0% | 0.0% | 0.0% | preliminary | not_opted_in |
| **Sam Taylor [No MBTI]** | 33.3% | 60.6% | 77.6% | high | RECOMMENDED |
| **Jordan Lee [ENTJ]** | 33.3% | 86.2% | 71.9% | high | RECOMMENDED |
| **Priya Patel [IN??]** | 25.0% | 0.0% | 0.0% | preliminary | not_opted_in |
| **Liam O'Connor [No MBTI]** | 25.0% | 0.0% | 0.0% | preliminary | not_opted_in |
| **Zoe Adams [INTJ]** | 100.0% | 97.1% | 95.6% | high | RECOMMENDED |
| **Noah Green [No MBTI]** | 33.3% | 0.0% | 0.0% | preliminary | not_opted_in |
| **Chloe Kim [INTP]** | 33.3% | 97.4% | 68.7% | moderate | RECOMMENDED |
| **Marcus Wright [INTJ]** | 25.0% | 0.0% | 0.0% | preliminary | not_opted_in |
| **Sofia Rossi [INFP]** | 0.0% | 0.0% | 0.0% | preliminary | not_opted_in |
| **Ethan Hunt [INTJ]** | 33.3% | 0.0% | 0.0% | preliminary | not_opted_in |
| **Ava Martinez [No MBTI]** | 33.3% | 0.0% | 0.0% | preliminary | not_opted_in |
| **Lucas Silva [ENFJ]** | 33.3% | 0.0% | 0.0% | preliminary | not_opted_in |
| **Harper Davis [ISTP]** | 66.7% | 0.0% | 0.0% | preliminary | not_opted_in |
| **Oliver Brown [ENFP]** | 25.0% | 86.2% | 94.1% | high | RECOMMENDED |
| **Emma Wilson [ISFJ]** | 0.0% | 0.0% | 0.0% | preliminary | not_opted_in |
| **Benjamin Clark [No MBTI]** | 0.0% | 0.0% | 0.0% | preliminary | not_opted_in |
| **Mia Robinson [INTJ]** | 33.3% | 0.0% | 0.0% | preliminary | not_opted_in |

---

## Current Limitations & Out-of-Scope Items

- **Demo authentication only:** Campus emails are domain-checked against `HORIZON_ALLOWED_DOMAINS` using the fixed demo verification code `123456`; no real email is sent.
- **Rule-based, hand-tuned matching:** Compatibility weights, thresholds, and adaptive onboarding branches are deterministic, manually tuned rules — no LLM or ML-trained ranking is used.
- **Exact-string matching of interests and skills:** Interests and skill tags use exact case-insensitive string equality without synonym expansion.
- **Unvalidated MBTI-style reflection:** The 16-item reflection (`compatibility/mbti.py`) is a HORIZON-developed conversational guide, not a psychometrically validated MBTI instrument.
- **Synthetic demo dataset:** Seeded accounts represent 25 fictional Horizon University students, not real campus users.
- **No in-app messaging or photos:** Students copy conversation starters to reach out offline or via university channels; photos, gender, and appearance are intentionally not collected.
- **Developer lab diagnostics:** When `HORIZON_LAB=1`, `/lab` and `/api/lab/*` expose internal numeric diagnostics strictly for developer testing.
