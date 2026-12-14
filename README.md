# HORIZON — Compatibility Engine V1.1

HORIZON is a compatibility-driven social discovery engine designed to help people discover others with whom they share a meaningful connection—evaluating inner-world alignment, coping dynamics, communication rhythms, and complementary traits rather than superficial keyword overlap.

## Core Design Principles

1. **Similarity ≠ Compatibility**: Two people can share identical hobbies yet possess clashing values, conflicting conflict styles, and incompatible communication rhythms.
2. **Internal Scoring Only**: Compatibility mathematics and multidimensional ranking exist strictly under the hood for ranking and filtering. Users never see gamified percentages (e.g., "94% compatible") or ordinal ranks ("Rank #1").
3. **Qualitative Discovery Cards**: Matches are presented through evidence-grounded narratives:
   - Shared Ground & Aligned Perspectives
   - Complementary Dynamics (Where You Balance Each Other)
   - Practical Readiness
   - Differences Worth Exploring
   - Thoughtful, Grounded Conversation Starters
4. **Input Optionality & Dynamic Weight Renormalization**: Most profile sections (values, coping, goals, MBTI, schedules) are strictly optional. Missing fields are never treated as disagreement or penalized with zero scores. Weights dynamically renormalize across observed dimensions.
5. **Separation of Compatibility from Confidence**: The engine distinguishes compatibility evidence from data confidence and explicitly communicates unknowns.
6. **"Run Before You Walk"**: The core matching intelligence is proven and tested against realistic synthetic archetypes before building large infrastructure or UI shells.

---

## MBTI-Style Assessment & Scientific Limitations

HORIZON includes a 16-question **HORIZON-developed MBTI-style assessment** (`compatibility/mbti.py`) measuring four continuous preference dimensions:
- Extraversion (E) vs Introversion (I)
- Sensing (S) vs Intuition (N)
- Thinking (T) vs Feeling (F)
- Judging (J) vs Perceiving (P)

### Psychometric & Scientific Limitations:
- **Disclaimer**: This is a HORIZON-developed assessment for conversational discovery, not an official Myers-Briggs Type Indicator instrument, and does not constitute a clinical or psychometric diagnosis.
- **Continuous Distribution vs Categorical Dichotomies**: Real psychological traits fall along continuous bell curves. Four-letter types artificially split people near the median (e.g. 51% vs 49% preferences).
- **Test-Retest Variability**: Self-reported typologies fluctuate based on mood, context, and time.
- **No Inherent Relational Determinism**: A shared or complementary type never guarantees relational success. HORIZON evaluates continuous dimension margins and treats MBTI as one contextual signal among values, coping, and goals. When MBTI is omitted, the engine evaluates available dimensions with zero penalty.

---

## Architecture V1.1

```
User A + User B
      │
      ▼
[ Hard Constraints Check ] (Configurable by context: location, campus, age bounds)
      │
      ▼
[ 4-Dimension Evaluation + Confidence Tracking ]
   1. Similarity (S)          : Shared active interests & cadence
   2. Alignment (A)           : Values, philosophy, goals, & conflict style
   3. Complementarity (C)     : Synergistic skills, coping balance, & MBTI dynamics
   4. Practical Fit (P)       : Availability overlap & communication channels
   ─────────────────────────────────────────────────────────────
   • Evidence Confidence (E)  : Coverage & depth (tracked separately)
   • Unknowns List            : Explicit list of omitted/private sections
      │
      ▼
[ Dynamic Weight Renormalization ] (Over observed dimensions only)
      │
      ▼
[ Context-Aware Internal Ranking ] (Friendship, project, study, creative, networking)
      │
      ▼
[ Match Explainer ] (Generates qualitative MatchDiscoveryCard; zero score leakage)
```

---

## Running the Benchmark Experiment & Web Testing Lab

```bash
# Set up virtual environment
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Option 1: Start the Interactive Web Testing Lab
uvicorn server:app --reload --port 8000
# Open http://127.0.0.1:8000 in your browser!

# Option 2: Run the CLI benchmark experiment
python run_experiment.py

# Option 3: Run the full automated test suite (21 tests)
pytest -v
```

---

## 25-Profile Benchmark Summary

Running `python run_experiment.py` benchmarks 24 varied candidate archetypes against **Alex Chen** (INTJ, CS student, values intellectual humility & craftsmanship, calm reflection under stress):

| Candidate | Archetype | Naive Overlap | HORIZON Score | Confidence | Status |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Blake Vance [ESTP]** | *Superficial Trap* (same hobbies, clashing values) | **100.0%** | **34.9%** | High | **Below Threshold** (Value clash) |
| **Charlie Moreau [INFJ]** | *Hidden Gem* (disjoint hobbies, high alignment & audio/AI synergy) | **0.0%** | **87.8%** | High | **Recommended** (Top match) |
| **Dan K. [ISTJ]** | *Complementary Backend Dev* | **0.0%** | **56.9%** | High | **Recommended** |
| **Elena Rostova [ENFP]** | *Frontend/UI Designer* (Design/AI synergy) | **0.0%** | **64.5%** | High | **Recommended** |
| **Maya Lin [INTJ]** | *Different Hobbies, Aligned Philosophy* | **0.0%** | **81.8%** | High | **Recommended** |
| **Liam O'Connor [No MBTI]** | *Missing MBTI, Rich Values* | **25.0%** | **77.6%** | High | **Recommended** (Smooth evaluation) |
| **Priya Patel [IN??]** | *Incomplete MBTI* (2 dimensions) | **25.0%** | **67.6%** | Moderate | **Recommended** |
| **Chloe Kim [INTP]** | *Missing Location Info* (Remote project collaborator) | **33.3%** | **89.8%** | Moderate | **Recommended** (Not filtered) |
| **Fiona Minimal** | *Sparse Profile* (1 hobby, high unknowns) | **33.3%** | **7.0%** | Preliminary | **Below Threshold** |
| **Benjamin Clark** | *Only Availability Provided* | **0.0%** | **60.9%** | Preliminary | **Preliminary Match** |
| **George Sterling** | *Incompatible Location* (London vs Boston in-person) | **33.3%** | **0.0%** | Preliminary | **Filtered (Constraint)** |
| **Ava Martinez** | *Incompatible Age* (Age 32 vs target range 19-25) | **33.3%** | **0.0%** | Preliminary | **Filtered (Constraint)** |
