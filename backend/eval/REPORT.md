# HORIZON Signal Engine Evaluation Report

> **Scope notice:** Small internal English-only evaluation (90 labelled texts + 16 semantic paraphrase/direction pairs). No Hinglish features are included. Do not generalize these metrics as production accuracy claims.

## 1. Inter-Labeller Agreement Ceiling (Step b)

- **Corpus size:** 90 natural student English texts (two independent labellers + adjudicated consensus)
- **Overall primary agreement:** 78/90 (`0.867`), **Cohen kappa = `0.862`**
- **Disagreements captured:** 15 borderline cases

## 2. Rule Extractor Metrics vs. Human Ceiling (Step c)

![IAA vs Python Extractor F1](charts/iaa_vs_extractor.svg)

| Dimension | Support (n) | Human IAA (kappa) | Precision | Recall | F1 | Status |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| `coping` | 15 | 0.867 (0.834) | 0.938 | 1.000 | **0.968** | OK |
| `communication` | 20 | 0.810 (0.764) | 0.900 | 0.900 | **0.900** | OK |
| `conflict` | 18 | 0.889 (0.854) | 0.944 | 0.944 | **0.944** | OK |
| `orientation` | 7 | 0.857 (0.767) | 1.000 | 1.000 | **1.000** | OK |
| `reasoning` | 13 | 0.786 (0.768) | 0.929 | 1.000 | **0.963** | OK |
| `maturity` | 13 | 0.929 (0.914) | 1.000 | 1.000 | **1.000** | OK |

Any dimension with F1 below `0.70` is marked `LOW RELIABILITY` and excluded from ranking.
On this 90-item internal set no dimension fell below `0.70`, though small per-dimension
supports (`n=7` for `orientation`) mean real student phrasing will require ongoing review
via the Judge Mode rule-confirmation indicator.

## 3. Linguistic Traps, Fairness & Safety Suite

![Trap and fairness pass rates](charts/trap_and_fairness_rates.svg)

| Check | Pass Rate | Notes |
| --- | ---: | --- |
| Quote-span exactness | `1.000` | `text[start:end] == signal.quote` |
| Negation-trap exact pass | `0.875` | Residual pragmatic case: `ev-067` |
| Past-vs-present exact pass | `1.000` | `used to ... now ...` |
| Plain-vs-dramatic invariance | `1.000` | Short plain vs ornate long pairs match |
| Typo & student slang pass | `1.000` | Normalized with raw span mapping |
| Crisis safety isolation | `1.000` | Routes to care, emits zero signals |
| Unknown preservation | `1.000` | Zero-signal filler never guessed |

Additional automated guarantees in `backend/tests/test_fairness_and_safety.py`:
- Name / pronoun / city swap invariance (`Priya/she/Mumbai` = `Marcus/he/Chicago` = `Taylor/they/Austin`).
- Ranking determinism under reversed candidate-pool ordering across all 5 full personas.
- Score-free public API payloads enforced recursively in `backend/tests/test_api.py`.

## 4. Optional Semantic Layer Decision: **DROP `fastembed` / `EmbeddingProvider`**

![Rules vs Embeddings](charts/rules_vs_embeddings.svg)

**Model tested:** `BAAI/bge-small-en-v1.5` via `fastembed==0.4.2` (CPU ONNX, local only).

| Metric | Rule (`rule-lexical-v1`) | Rules + Embedding |
| --- | ---: | ---: |
| Precision (16-pair suite) | `0.400` | `0.333` |
| Recall (16-pair suite) | `0.250` | `0.250` |
| F1 (16-pair suite) | `0.308` | `0.286` |
| Runtime (16 pairs) | `1.12 ms` | `1329.18 ms` |
| Extra packages / weights | `0 / 0 MiB` | `19 / 66.5 MiB` |
| Uncached download+load | `0 s` | `28.90 s` |
| Antonym trap mean cosine | n/a | `0.736` (4/4 false pos at 0.65) |
| Paraphrase mean cosine | n/a | `0.646` |
| Unrelated mean cosine | n/a | `0.495` |

**Decision: `DROP`.** Dropped fastembed/EmbeddingProvider from v1 runtime: adding it lowered combined F1 (0.308 -> 0.286), triggered 4/4 false positives on opposite-direction traps (mean cosine 0.736 > paraphrase mean 0.646), ran ~1,187x slower (1.12 ms -> 1329.18 ms), added 66.5 MiB weights + 19 transitive packages, and broke 2/6 seeded persona Top-3 parity results.

Top-3 persona changes when plugging embeddings into `compute_reasoning_similarity`:
- `meera`: rule `['rohan', 'lucas', 'zainab']` vs embedding `['rohan', 'omar', 'zainab']`
- `kabir`: rule `['tariq', 'rohan', 'vikram']` vs embedding `['tariq', 'rohit', 'vikram']`

### Per-pair semantic benchmark snapshot

| ID | Kind | Expected | Rule | Raw Cosine | Combined |
| --- | --- | ---: | ---: | ---: | ---: |
| `sb-01` | `paraphrase` | 1 | 0.33 | 0.650 | 0.38 |
| `sb-02` | `paraphrase` | 1 | 0.04 | 0.657 | 0.09 |
| `sb-03` | `paraphrase` | 1 | 0.00 | 0.614 | 0.00 |
| `sb-04` | `paraphrase` | 1 | 0.33 | 0.710 | 0.38 |
| `sb-05` | `paraphrase` | 1 | 0.00 | 0.661 | 0.05 |
| `sb-06` | `paraphrase` | 1 | 0.00 | 0.666 | 0.05 |
| `sb-07` | `paraphrase` | 1 | 0.00 | 0.714 | 0.05 |
| `sb-08` | `paraphrase` | 1 | 0.00 | 0.546 | 0.00 |
| `sb-09` | `direction_trap` | 0 | 0.88 | 0.721 | 1.00 |
| `sb-10` | `direction_trap` | 0 | 0.78 | 0.702 | 0.83 |
| `sb-11` | `direction_trap` | 0 | 0.96 | 0.755 | 1.00 |
| `sb-12` | `direction_trap` | 0 | 0.24 | 0.768 | 0.36 |
| `sb-13` | `unrelated` | 0 | 0.00 | 0.518 | 0.00 |
| `sb-14` | `unrelated` | 0 | 0.00 | 0.565 | 0.00 |
| `sb-15` | `unrelated` | 0 | 0.00 | 0.425 | 0.00 |
| `sb-16` | `unrelated` | 0 | 0.00 | 0.471 | 0.00 |

The `SimilarityProvider` `Protocol` stays in `engine/signals/similarity_provider.py`
so a future version with stance-direction gating can re-evaluate a semantic model.

## 5. Honest Remaining Limitations & Failure Cases

1. **Pragmatic contrast (`ev-067`):** `"People think I avoid tough talks because I stay quiet at first, though I actually just take a breather before talking."` still emits `conflict:avoid` alongside `conflict:cool-off-then-talk`.
2. **Zero-overlap paraphrase recall (`0.25`):** `compute_reasoning_similarity` misses paraphrased values that share neither tokens nor theme regexes (`sb-02`, `sb-03`, `sb-05`–`sb-08`).
3. **Negation-blind token overlap:** `sb-09`–`sb-11` prove both lexical overlap and raw embeddings score high on opposite-polarity sentences (`love` vs `hate planning`). Stance direction therefore MUST stay driven solely by the user's explicit Agree/Disagree/Mixed choice.
4. **Small internal eval & synthetic cohort:** Only 90 labelled English texts and 31 fictional student profiles; real campus deployment needs a larger independent eval set.

Regenerate this report and charts with:

```bash
cd backend && .venv/bin/python -m scripts.generate_eval_report
```
