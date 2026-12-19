# HORIZON Compatibility Engine (`src/engine/`)

The matching engine runs deterministically in TypeScript (`src/engine/ranker.ts`) across six sequential stages. Numerical scores are **internal only**: they rank candidates and drive qualitative status badges (`Strong`, `Solid`, `Emerging`, `Filtered`) and 1–4 dot meters in Judge Mode, while student-facing views render **only natural-language explanations and quote chips** (`from your answers`).

## The Six Stages

1. **Basic Constraints (`src/engine/constraints.ts`)**
   - Rejects self-comparison, profiles with `< 6` answered items, university boundary mismatches (both must belong to Horizon Demo University), and mode opt-in mismatches (`friend`, `study`, `project`, `conversation`).
2. **Shared Ground (`src/engine/sharedGround.ts`)**
   - Tokenizes interests and goal statements for concept/semantic overlap (`extractSemanticDomains`), capping score with diminishing returns (`min(1, matches / 3.8)`) so hobby similarity alone cannot dominate deeper compatibility.
3. **Philosophical Alignment (`src/engine/philosophicalAlignment.ts`)**
   - Combines structured values, `Values` / `Disagreement` Guide insights, and stance reasoning (`evaluateStancePairs` in `stanceEvaluator.ts`).
   - Compares **reasoning alongside Agree/Mixed/Disagree position**: matching position with shallow/incompatible reasoning scores lower than authentic value grounding. Flags friction axes such as `quietCare` vs. `hustle_aggression`.
4. **Complementary Dynamics (`src/engine/complementaryDynamics.ts`)**
   - Evaluates mutual Strength ↔ Growth Area bridges (`detectStrengthGrowthBridge`), coping/stress rhythm pairing (`detectCopingProfile`), opposing stances held with curious/respectful reasoning (`Perspective contrast`), and Act 1 MBTI-style poles only as subtle tiebreakers.
   - Any MBTI dimension marked *"Not quite"* in Act 1 (`disputed`) is explicitly down-weighted relative to lived reflections.
5. **Practical Fit (`src/engine/practicalFit.ts`)**
   - Evaluates overlapping campus availability windows, communication cadence compatibility (`detectCommCadence`), and shared looking-for goals.
6. **Confidence & Evidence Safeguard (`src/engine/confidence.ts`)**
   - Computes both anchor readiness (`assessAnchorConfidence`) and pairwise evidence sufficiency (`evaluatePairConfidence`).
   - Thin profiles (e.g., *Sam*, or heavily disputed Act 1 sketches lacking Guide stories) trigger `insufficientEvidence: true` (*"We need to know you a little better"*) with actionable prompts instead of surfacing speculative matches.

## Top-3 Selection & Explanations

- Mode-aware internal weighting blends stages 2–5 (`project` emphasizes complementarity + alignment; `study` emphasizes practical fit; `conversation` emphasizes alignment + shared ground).
- `selectDiverseTopThree` keeps `#1` overall match and fills remaining slots by surfacing underrepresented lead archetypes (`shared_ground`, `complementary`, `practical`) within a 0.72 relative band of `#1`.
- `buildMatchExplanationCard` (`src/engine/explanation.ts`) builds the 5 match card sections (*Shared Ground*, *Aligned Perspectives*, *Complementary Dynamics & Differences*, *Practical Readiness*, *Conversation Starters*) strictly from `EvidenceItem[]`, masking `matching_only` entries via `resolveConsentField`.
