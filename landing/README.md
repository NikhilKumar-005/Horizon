# HORIZON — Concept Landing Page & Interactive Demo Sandbox

Art-directed WebGL and editorial landing site plus an interactive, sandboxed **Demo Mode** for **HORIZON**, an explainable university peer-discovery concept currently in development.

## Stack & Commands
- **React 18 + Vite + TypeScript + Tailwind CSS v4**
- **React Three Fiber + Three.js + `@react-three/postprocessing`** (selective desktop Bloom only, custom GLSL sky/film-grain/point-field & organic vertex noise shaders)
- **GSAP + ScrollTrigger + Lenis** smooth night-to-sunrise progression
- **Framer Motion + Zustand (`sessionStorage`-persisted state)**
- **Optional Serverless LLM Guide Endpoint (`/api/guide`)**: Vercel Edge/Node handler (`api/guide.ts`) + matching Vite dev middleware (`vite.config.ts`) with strict 4-second abort timeout & deterministic scripted fallback

```bash
cd landing
npm install
npm run dev      # http://127.0.0.1:5173/
npm test         # Vitest unit test suite
npm run build    # Type-check (tsc -b) + production bundle in dist/
npm run preview  # Serve built bundle at http://127.0.0.1:5173/
```

To enable the live LLM Guide in local dev or serverless deployment, set server-side `GEMINI_API_KEY` (or `OPENAI_API_KEY`) in `.env` or deployment environment variables. **Never prefix keys with `VITE_`** — keys remain strictly server-side, and the Guide falls back seamlessly to scripted branching mode when absent or when a call exceeds 4 seconds.

## 3-Act Assessment Flow (`/demo/onboarding`)
HORIZON treats fixed scale scores as a rough starting hypothesis rather than a final verdict:
1. **Act 1 — MBTI-Style Tendencies Sketch:** Quick (20 situational dilemmas, ~3 min) or Full (40 dilemmas, ~7 min) covering `E/I`, `S/N`, `T/F`, and `J/P` without copying any commercial instrument. Each item includes a 5-point behavioral spectrum plus an *"It depends"* toggle that captures a context note instead of coercing a score. Results display four qualitative spectrum bars (`Slight` / `Moderate` / `Clear` lean) with per-dimension *"Feels right / Not quite"* confirmation flags.
2. **Act 2 — The Guide (Conversational Agent + Live Evidence Panel):** A split-pane conversation covering 7 core themes (*Values, Under stress, Communication, Disagreement, Growth, What I want from connections, Goals*), interleaved with 4–6 **Agree / Mixed / Disagree** Stance Cards that capture *reasoning* alongside position.
   - Gently cross-checks any Act 1 axis marked *"Not quite"* or contradicted by a story — letting the student's lived voice override the checklist.
   - Live Evidence Panel lights up a 7-star theme constellation and renders editable quote-backed cards (*Edit*, *Remove*, *"That’s not quite right"*), turning into a mobile bottom sheet on small viewports.
   - **Safety First:** Crisis or self-harm phrasing halts assessment collection immediately, offers compassionate campus / `988` resources, and stores zero profile traits.
3. **Act 3 — *"Here’s what I understood"* Review & Consent:** Summarizes your MBTI-style sketch, Guide insights, stances, and qualitative **Evidence Level** (`Emerging` / `Solid` / `Strong`). Requires explicit confirmation dialogs (`<ConfirmDialog />`) before leaving mid-draft, quoting an answer to matches, removing insights/stances, resetting, switching accounts, or spending one of two annual discovery suns (*hold-to-confirm*).

## What Is Simulated vs Real
- **Fictional University & Pool (`HORIZON Demo University`):** All 6 sign-in personas (*Aarav, Meera, Kabir, Zoya, Rohan, Sam*) and 24 pool members in `src/data/` are completely synthetic students with zero gender or photo fields.
- **Real Client-Side Engine (`src/engine/`):** Constraint filtering, Shared Ground, Philosophical Stance + Reasoning Alignment, Complementary Dynamics (including cross-checked/disputed axis weighting), Practical Fit, Confidence Safeguard (`Sam` triggers insufficient evidence until enriched), and Explanation generation all execute live in TypeScript.
- **Judge Mode Tools:** Turning on **Judge mode** in the header enables a 5-step guided tour, **"Autofill a sample conversation"** (~4s realistic stream in Act 2, editable afterwards), **"See how {name} answered"** drawers across accounts & match cards, and **"Under the hood · 6 stages"** qualitative stage diagnostics & dot meters on any match card.
- **Simulated Persistence & Responses:** All state lives strictly in browser `sessionStorage` with automatic 20-minute idle reset cleanup (+30-second countdown notice). When no server LLM API key is set, both `/api/guide` and `/api/chat` return `{ fallback: true }` so deterministic offline branching scripts run cleanly with zero errors.

## Judge Walkthrough (~2 min)
1. **Landing (`/`) -> `/demo`:** Toggle **Judge mode** in the top bar for guided highlights.
2. **Account Picker & Safeguard (`/demo` -> `/demo/discover`):** Enter as *Aarav* to see 3 archetypes (*Shared Ground*, *Complementary Dynamics*, *Practical Fit*), or enter as *Sam (just joined)* to verify the low-evidence safeguard before answering reflections.
3. **3-Act Assessment (`/demo/onboarding`):** Sketch Act 1 (including *"It depends"* notes & *"Not quite"* axis disputes), run **Autofill a sample conversation** in Act 2, and review private (`matching_only`) vs. `quotable` visibility in Act 3.
4. **Match Card & What-If Lab (`/demo/match/:id`):** Explore all 5 ARIA tabs + `"from your answers"` proof chips, flip stress/communication answers in the **What-If Lab** to watch live Top-3 reordering, and inspect **Under the hood · 6 stages**.
5. **Simulated Chat (`/demo/chat/:id`):** Confirm opening chat, tap grounded conversation starter chips, and exchange turns via `/api/chat` or the intent-branching offline fallback (note appears after 6+ messages).

## Privacy & Explainability Model
- **Strict Private-By-Default (`matching_only`):** Every extracted insight and stance defaults to *Used for matching only*. Unless a student explicitly confirms *Can be quoted to a match*, match cards only show grounded paraphrases tagged `from private answers` rather than leaking verbatim quotes.
- **Grounded Evidence Over Invented Traits:** Both the LLM prompt + runtime quote verifier (`isQuoteGrounded`) and scripted fallback extract only statements anchored in the student's actual words and block unstated inference of sensitive attributes.
- **Zero Percentages or Scores in UI:** Numeric rankings exist solely inside engine logic for Top-3 selection and are never rendered as percentages or scores in student-facing views.
- **Deliberate Two-Discovery Cadence:** Every student starts with 2 discovery suns (hold-to-confirm before spending), entering a 12-month lock after the second use (with a *Demo only: reset my account* override in the sandbox).

## Key Design & Accessibility Safeguards
1. **Night-to-Dawn WebGL Progression:** Custom linear-calibrated GLSL sky and receding parabolic student-body field persist behind sections so scrolling moves seamlessly from midnight horizon ember glow to morning sunrise at the waitlist section.
2. **Reduced GPU Footprint on Mobile:** DPR caps at `1.75`, desktop point density scales down on `<768px`, and selective bloom is omitted on mobile tiers.
3. **Accessible Controls & Motion:** Honors `prefers-reduced-motion: reduce`, uses accessible `role="alertdialog"` `<ConfirmDialog />` (keyboard/Esc closable, default-focused safe action, backdrop does not confirm), ARIA tabs on Match Card, and contrast-verified dark dusk surfaces (`#07090F` / `#0E131D`).
