# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

University students at a single institution ("Horizon University" across North, South, and East campuses) looking for peer connections that last beyond surface hobbies: thoughtful friends, study partners, project collaborators, creative partners, and peer mentorship connections.

- **Situation & emotional state:** Often hesitant to use swipe-based social apps, tired of superficial photo/popularity filters, and wanting clarity on *why* two people might work well together before starting a conversation.
- **Secondary user (developer/evaluator, behind `HORIZON_LAB=1`):** Researcher or tester inspecting compatibility engine weights, score breakdowns, MBTI scoring, and candidate rankings at `/lab`.

## Product Purpose

HORIZON is an explainable, non-gender-biased compatibility-matching platform for university students. Instead of photos, likes, feeds, or superficial keyword overlap, HORIZON evaluates deeper compatibility across shared interests, value alignment, complementary coping/communication/decision dynamics, and practical schedule/campus readiness—and explains *why* two students might connect, grounded strictly in verified signals.

Success means:
- Students complete profile reflection without form fatigue and understand how each answer informs matching.
- Match cards communicate *why* a pairing works (what helped, what differs, practical readiness, conversation starters) clearly and honestly without fabricating traits.
- Every view preserves privacy choices, enforces explicit campus boundaries, and works seamlessly on mobile (`375px`), tablet (`768px`), and desktop (`1440px`).

## Positioning

Unlike conventional campus social or dating tools built around photos, popularity, and opaque black-box swiping, HORIZON computes structured, multi-dimensional compatibility and surfaces the concrete reasoning (aligned values, complementary stress support, honest differences, and low-confidence gaps) right on the discovery card.

## Operating Context

- Core user journey: Landing (`/`) → Campus email sign-in / demo mode (`/auth`) → Conversational rule-based onboarding (`/onboarding`, including the 16-item HORIZON personality reflection) → Discovery & Match Cards (`/discover`) → Saved Matches (`/saved`), Profile & per-section Privacy Controls (`/profile`), Settings & data deletion (`/settings`).
- Scarcity/pacing rule: Each student receives 2 discovery opportunities per year (resetting 1 year after the second run), returning up to 3 qualified matches per run and persisting results across visits.

## Capabilities and Constraints

- **Stack:** FastAPI + SQLite (`server.py`, `compatibility/*`, `backend/*`) and Next.js 15 App Router + TypeScript + Tailwind CSS v4 + Radix UI + Framer Motion + TanStack Query (`/web`). Developer lab served at `/lab` (`/static/*`) behind `HORIZON_LAB=1`.
- **Identity & Privacy Constraints:** No photos, gender, age, appearance fields, feeds, swiping, gamification, or messaging. Per-section controls separate *"Use for matching"* from *"Show on match cards"*. Full account and profile deletion must erase data server-side.
- **Honesty Constraints:** Rule-based matching engine only (`compatibility/*`); never claim LLM/AI synthesis, real university email delivery (uses labelled Demo Mode code `123456`), or official Myers-Briggs validation.
- **Confirmed Match Visibility Rule:** Student-facing `/web` never renders numeric scores, percentages, confidence numbers, or internal ranks (enforced by `tests/test_api_app.py`). `/web` conveys compatibility strictly through qualitative fit tiers, plain-language reasons, and qualitative factor balance indicators derived from existing non-numeric API fields. Quantitative percentages (rounded whole numbers, e.g. `84%`), numeric factor bars/rings, and naive keyword-overlap comparisons live exclusively in the developer `/lab` interface (`/static/*`, gated by `HORIZON_LAB=1`).

## Brand Commitments

- **Name:** HORIZON
- **Logo:** `Assets/Vector.svg` — bold geometric `"H"` monogram with soft `11px` outer corner radius, angled crossbar notch, and integrated drop/pin motif inside the right stem (`#00BBFF` electric cyan + `#2B2B2B` charcoal ink). Must never be stretched, distorted, recolored, or redrawn.
- **Tone of Voice:** Warm, lucid, intellectually honest, plain-spoken, and calm. No admin jargon (`vectors`, `weights`, `internal rank`) in student-facing copy; no hype, exclamation bloat, or marketing fluff. Errors name what failed, why, and the concrete recovery step.

## Evidence on Hand

- `Assets/Vector.svg` — canonical brand monogram mark.
- `data/synthetic_profiles.py` & `scripts/seed_demo.py` — 25 Horizon University student profiles covering diverse majors, edge-case sparseness (Fiona), incomplete assessment (Liam), high-similarity trap (Blake vs Alex), high-complementarity match (Charlie vs Alex), and hard-constraint filtering (Mia, Sofia).
- `tests/test_engine.py`, `tests/test_explainer.py`, `tests/test_mbti.py`, `tests/test_api_app.py` — 42 automated backend tests.

## Product Principles

1. **Explainability is the product:** Never show an unexplained affinity claim; ground every reason, strength, and tension in verified user inputs.
2. **Respect scarcity and privacy:** Discovery is deliberate (2 runs/year, up to 3 matches); hidden or unverified fields never leak onto cards or scores.
3. **Calm clarity over dashboard noise:** One clear primary action per screen; progressive disclosure over walls of controls.
4. **Resilient under real data:** Long names, single-letter initials, empty states, 0 matches, and narrow phones receive designed states, never layout collapse.

## Accessibility & Inclusion

- WCAG AA minimum contrast across all light and dark surfaces (`>= 4.5:1` body/UI text, `>= 3:1` large text, focus rings, and non-text UI controls; dark ink `#2B2B2B` or `#161A1D` on `#00BBFF` cyan, never white on cyan).
- Keyboard-first navigation, visible focus outlines, >= 24px CSS minimum interactive targets (`>= 44px` on mobile touch targets), semantic landmark/heading hierarchy, and full `prefers-reduced-motion` support.
