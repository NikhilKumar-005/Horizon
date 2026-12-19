# Evaluation Summary

Full auto-generated evaluation details and SVG charts live in [`backend/eval/REPORT.md`](../backend/eval/REPORT.md) (regenerate via `make eval`).

> **Scope notice:** Small internal **English-only** evaluation (`90` labelled texts + `16` semantic paraphrase/direction pairs). No Hinglish features are included. Do not generalize these figures as production accuracy claims.

## Inter-Labeller Agreement & Extractor Metrics

- **Dual-labeller ceiling (90 texts):** `78/90` (`0.867`), **Cohen's kappa = `0.862`**, `15` borderline disagreements captured.
- **Rule extractor micro F1 (all above `0.70` floor):**
  - `coping` (`n=15`): `P=0.938`, `R=1.000`, `F1=0.968` (IAA `0.867`, kappa `0.834`)
  - `communication` (`n=20`): `P=0.900`, `R=0.900`, `F1=0.900` (IAA `0.810`, kappa `0.764`)
  - `conflict` (`n=18`): `P=0.944`, `R=0.944`, `F1=0.944` (IAA `0.889`, kappa `0.854`)
  - `orientation` (`n=7`): `P=1.000`, `R=1.000`, `F1=1.000` (IAA `0.857`, kappa `0.767`)
  - `reasoning` (`n=13`): `P=0.929`, `R=1.000`, `F1=0.963` (IAA `0.786`, kappa `0.768`)
  - `maturity` (`n=13`): `P=1.000`, `R=1.000`, `F1=1.000` (IAA `0.929`, kappa `0.914`)
- **Traps, fairness & safety:** quote-span exactness `1.000`, negation traps `0.875`, past-vs-present `1.000`, plain-vs-dramatic `1.000`, typo & slang `1.000`, crisis safety `1.000`, unknown preservation `1.000`.
- **Automated backend fairness tests:** name/pronoun/city swap invariance and reversed-pool ranking determinism (`backend/tests/test_fairness_and_safety.py`).

## Embeddings Decision: DROP `fastembed` / `EmbeddingProvider`

Benchmarked `BAAI/bge-small-en-v1.5` (`fastembed==0.4.2`, local CPU ONNX) on a 16-pair paraphrase + opposite-direction + unrelated suite:

- F1 dropped (`0.308 -> 0.286`), precision dropped (`0.400 -> 0.333`), recall unchanged (`0.250`).
- Opposite-direction traps scored higher mean raw cosine (`0.736`) than genuine paraphrases (`0.646`), triggering `4/4` false positives at `0.65`.
- Runtime jumped ~1,187x (`1.12 ms -> 1329.18 ms`), adding `66.5 MiB` weights and `19` transitive packages (`28.90 s` uncached download+load), and altered `2/6` baseline persona Top-3 rankings (`meera`, `kabir`).
- Decision: **dropped from v1 runtime**. `SimilarityProvider` (`Protocol`) remains in `backend/engine/signals/similarity_provider.py` for future re-evaluation with explicit stance-direction gating.

## Known Remaining Limitations

1. **Pragmatic contrast (`ev-067`):** `"People think I avoid tough talks because I stay quiet at first, though I actually just take a breather before talking."` still emits `conflict:avoid` alongside `conflict:cool-off-then-talk`.
2. **Zero-overlap paraphrase recall (`0.250`):** `compute_reasoning_similarity` misses paraphrased values sharing neither tokens nor theme regexes.
3. **Negation-blind similarity:** Both lexical overlap and raw embeddings score high on opposite-polarity text (`sb-09`–`sb-11`); stance direction must stay driven by explicit Agree/Disagree/Mixed choices.
4. **Small internal corpus:** 90 English texts (`n=7` for `orientation`) and 31 fictional profiles.
