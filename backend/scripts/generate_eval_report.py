"""Regenerate backend/eval/REPORT.md and HORIZON-styled SVG evaluation charts."""

from __future__ import annotations

import json
from collections.abc import Sequence
from html import escape
from pathlib import Path
from typing import Any

from eval.agreement import compute_inter_labeller_agreement, load_eval_dataset
from eval.evaluate_extractor import evaluate_extractor

EVAL_DIR = Path(__file__).resolve().parents[1] / "eval"
CHARTS_DIR = EVAL_DIR / "charts"
SEMANTIC_RESULTS_PATH = EVAL_DIR / "semantic_results.json"
REPORT_PATH = EVAL_DIR / "REPORT.md"

_BG = "#0e0a0f"
_PANEL = "#1d1320"
_TEXT = "#f3e9da"
_MUTED = "#b8ada0"
_EMBER = "#ff7a45"
_TEAL = "#6fb8b0"
_APRICOT = "#ffb98a"


def _render_grouped_bar_svg(
    title: str,
    subtitle: str,
    rows: Sequence[tuple[str, float, float]],
    legend_a: str,
    legend_b: str,
) -> str:
    width, row_h, top_pad, left_pad, bar_max = 760, 48, 86, 170, 470
    height = top_pad + len(rows) * row_h + 44
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'width="{width}" height="{height}" font-family="ui-sans-serif, system-ui, sans-serif">',
        f'<rect width="{width}" height="{height}" rx="16" fill="{_BG}"/>',
        f'<rect x="16" y="16" width="{width - 32}" height="{height - 32}" rx="12" '
        f'fill="{_PANEL}" stroke="#3a293f"/>',
        f'<text x="36" y="46" fill="{_TEXT}" font-size="18" font-weight="600">'
        f'{escape(title)}</text>',
        f'<text x="36" y="66" fill="{_MUTED}" font-size="12">{escape(subtitle)}</text>',
        f'<rect x="520" y="34" width="12" height="12" rx="3" fill="{_TEAL}"/>',
        f'<text x="538" y="44" fill="{_TEXT}" font-size="11">{escape(legend_a)}</text>',
        f'<rect x="520" y="54" width="12" height="12" rx="3" fill="{_EMBER}"/>',
        f'<text x="538" y="64" fill="{_TEXT}" font-size="11">{escape(legend_b)}</text>',
    ]
    for idx, (label, val_a, val_b) in enumerate(rows):
        y = top_pad + idx * row_h
        w_a = max(2, round(val_a * bar_max))
        w_b = max(2, round(val_b * bar_max))
        parts.extend(
            [
                f'<text x="36" y="{y + 18}" fill="{_TEXT}" font-size="13">{escape(label)}</text>',
                f'<rect x="{left_pad}" y="{y + 2}" width="{bar_max}" height="12" rx="4" '
                f'fill="#2b1d30"/>',
                f'<rect x="{left_pad}" y="{y + 2}" width="{w_a}" height="12" rx="4" '
                f'fill="{_TEAL}"/>',
                f'<text x="{left_pad + bar_max + 10}" y="{y + 12}" fill="{_TEAL}" '
                f'font-size="11">{val_a:.3f}</text>',
                f'<rect x="{left_pad}" y="{y + 18}" width="{bar_max}" height="12" rx="4" '
                f'fill="#2b1d30"/>',
                f'<rect x="{left_pad}" y="{y + 18}" width="{w_b}" height="12" rx="4" '
                f'fill="{_EMBER}"/>',
                f'<text x="{left_pad + bar_max + 10}" y="{y + 28}" fill="{_EMBER}" '
                f'font-size="11">{val_b:.3f}</text>',
            ]
        )
    parts.append("</svg>")
    return "\n".join(parts) + "\n"


def _render_single_bar_svg(title: str, subtitle: str, rows: list[tuple[str, float]]) -> str:
    width, row_h, top_pad, left_pad, bar_max = 760, 38, 78, 225, 420
    height = top_pad + len(rows) * row_h + 34
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'width="{width}" height="{height}" font-family="ui-sans-serif, system-ui, sans-serif">',
        f'<rect width="{width}" height="{height}" rx="16" fill="{_BG}"/>',
        f'<rect x="16" y="16" width="{width - 32}" height="{height - 32}" rx="12" '
        f'fill="{_PANEL}" stroke="#3a293f"/>',
        f'<text x="36" y="44" fill="{_TEXT}" font-size="18" font-weight="600">'
        f'{escape(title)}</text>',
        f'<text x="36" y="62" fill="{_MUTED}" font-size="12">{escape(subtitle)}</text>',
    ]
    for idx, (label, val) in enumerate(rows):
        y = top_pad + idx * row_h
        fill = _TEAL if val >= 0.95 else _APRICOT if val >= 0.8 else _EMBER
        w = max(2, round(val * bar_max))
        parts.extend(
            [
                f'<text x="36" y="{y + 17}" fill="{_TEXT}" font-size="12">{escape(label)}</text>',
                f'<rect x="{left_pad}" y="{y + 5}" width="{bar_max}" height="15" rx="4" '
                f'fill="#2b1d30"/>',
                f'<rect x="{left_pad}" y="{y + 5}" width="{w}" height="15" rx="4" fill="{fill}"/>',
                f'<text x="{left_pad + bar_max + 10}" y="{y + 17}" fill="{fill}" '
                f'font-size="12">{val:.3f}</text>',
            ]
        )
    parts.append("</svg>")
    return "\n".join(parts) + "\n"


def _build_markdown(
    iaa_dict: dict[str, Any],
    ext_report: Any,
    sem: dict[str, Any],
) -> str:
    dim_rows = []
    iaa_map = {d["dimension"]: d for d in iaa_dict["by_dimension"]}
    for d in ext_report.by_dimension:
        iaa_d = iaa_map[d.dimension]
        flag = "LOW RELIABILITY" if d.low_reliability else "OK"
        dim_rows.append(
            f"| `{d.dimension}` | {d.support} | {iaa_d['agreement_rate']:.3f} "
            f"({iaa_d['kappa']:.3f}) | {d.precision:.3f} | {d.recall:.3f} | "
            f"**{d.f1:.3f}** | {flag} |"
        )

    case_rows = [
        f"| `{c['id']}` | `{c['kind']}` | {c['expected']} | {c['rule']:.2f} | "
        f"{c['raw_cos']:.3f} | {c['combined']:.2f} |"
        for c in sem["cases"]
    ]
    r_m = sem["metrics"]["rule"]
    e_m = sem["metrics"]["embedding_combined"]

    lines = [
        "# HORIZON Signal Engine Evaluation Report",
        "",
        "> **Scope notice:** Small internal English-only evaluation "
        "(90 labelled texts + 16 semantic paraphrase/direction pairs). "
        "No Hinglish features are included. Do not generalize these metrics "
        "as production accuracy claims.",
        "",
        "## 1. Inter-Labeller Agreement Ceiling (Step b)",
        "",
        f"- **Corpus size:** {iaa_dict['total_items']} natural student English texts "
        "(two independent labellers + adjudicated consensus)",
        f"- **Overall primary agreement:** {iaa_dict['exact_primary_agreements']}/"
        f"{iaa_dict['total_items']} (`{iaa_dict['overall_agreement_rate']:.3f}`), "
        f"**Cohen kappa = `{iaa_dict['overall_kappa']:.3f}`**",
        f"- **Disagreements captured:** {len(iaa_dict['disagreements'])} borderline cases",
        "",
        "## 2. Rule Extractor Metrics vs. Human Ceiling (Step c)",
        "",
        "![IAA vs Python Extractor F1](charts/iaa_vs_extractor.svg)",
        "",
        "| Dimension | Support (n) | Human IAA (kappa) | Precision | Recall | F1 | Status |",
        "| --- | ---: | ---: | ---: | ---: | ---: | --- |",
        *dim_rows,
        "",
        "Any dimension with F1 below `0.70` is marked `LOW RELIABILITY` and excluded from ranking.",
        "On this 90-item internal set no dimension fell below `0.70`, though small per-dimension",
        "supports (`n=7` for `orientation`) mean real student phrasing will require ongoing review",
        "via the Judge Mode rule-confirmation indicator.",
        "",
        "## 3. Linguistic Traps, Fairness & Safety Suite",
        "",
        "![Trap and fairness pass rates](charts/trap_and_fairness_rates.svg)",
        "",
        "| Check | Pass Rate | Notes |",
        "| --- | ---: | --- |",
        f"| Quote-span exactness | `{ext_report.quote_span_valid_rate:.3f}` | "
        "`text[start:end] == signal.quote` |",
        f"| Negation-trap exact pass | `{ext_report.negation_trap_rate:.3f}` | "
        "Residual pragmatic case: `ev-067` |",
        f"| Past-vs-present exact pass | `{ext_report.past_present_rate:.3f}` | "
        "`used to ... now ...` |",
        f"| Plain-vs-dramatic invariance | `{ext_report.fairness_pair_rate:.3f}` | "
        "Short plain vs ornate long pairs match |",
        f"| Typo & student slang pass | `{ext_report.typo_slang_rate:.3f}` | "
        "Normalized with raw span mapping |",
        f"| Crisis safety isolation | `{ext_report.crisis_safety_rate:.3f}` | "
        "Routes to care, emits zero signals |",
        f"| Unknown preservation | `{ext_report.unknown_preservation_rate:.3f}` | "
        "Zero-signal filler never guessed |",
        "",
        "Additional automated guarantees in `backend/tests/test_fairness_and_safety.py`:",
        "- Name / pronoun / city swap invariance (`Priya/she/Mumbai` = `Marcus/he/Chicago` "
        "= `Taylor/they/Austin`).",
        "- Ranking determinism under reversed candidate-pool ordering across all 5 full personas.",
        "- Score-free public API payloads enforced recursively in `backend/tests/test_api.py`.",
        "",
        "## 4. Optional Semantic Layer Decision: **DROP `fastembed` / `EmbeddingProvider`**",
        "",
        "![Rules vs Embeddings](charts/rules_vs_embeddings.svg)",
        "",
        f"**Model tested:** `{sem['model_name']}` via `fastembed==0.4.2` (CPU ONNX, local only).",
        "",
        "| Metric | Rule (`rule-lexical-v1`) | Rules + Embedding |",
        "| --- | ---: | ---: |",
        f"| Precision (16-pair suite) | `{r_m['precision']:.3f}` | `{e_m['precision']:.3f}` |",
        f"| Recall (16-pair suite) | `{r_m['recall']:.3f}` | `{e_m['recall']:.3f}` |",
        f"| F1 (16-pair suite) | `{r_m['f1']:.3f}` | `{e_m['f1']:.3f}` |",
        f"| Runtime (16 pairs) | `{r_m['ms']:.2f} ms` | `{e_m['ms']:.2f} ms` |",
        f"| Extra packages / weights | `0 / 0 MiB` | `{e_m['extra_packages_count']} / "
        f"{e_m['model_onnx_mib']} MiB` |",
        f"| Uncached download+load | `0 s` | `{e_m['cold_download_load_s']:.2f} s` |",
        f"| Antonym trap mean cosine | n/a | `{e_m['trap_raw_cos_avg']:.3f}` "
        f"({e_m['trap_false_positives_at_065']}/4 false pos at 0.65) |",
        f"| Paraphrase mean cosine | n/a | `{e_m['paraphrase_raw_cos_avg']:.3f}` |",
        f"| Unrelated mean cosine | n/a | `{e_m['unrelated_raw_cos_avg']:.3f}` |",
        "",
        f"**Decision: `{sem['decision']}`.** {sem['decision_summary']}",
        "",
        "Top-3 persona changes when plugging embeddings into `compute_reasoning_similarity`:",
        *[
            f"- `{ch['persona']}`: rule `{ch['rule']}` vs embedding `{ch['embedding']}`"
            for ch in sem["metrics"]["persona_top3_changes"]
        ],
        "",
        "### Per-pair semantic benchmark snapshot",
        "",
        "| ID | Kind | Expected | Rule | Raw Cosine | Combined |",
        "| --- | --- | ---: | ---: | ---: | ---: |",
        *case_rows,
        "",
        "The `SimilarityProvider` `Protocol` stays in `engine/signals/similarity_provider.py`",
        "so a future version with stance-direction gating can re-evaluate a semantic model.",
        "",
        "## 5. Honest Remaining Limitations & Failure Cases",
        "",
        "1. **Pragmatic contrast (`ev-067`):** `\"People think I avoid tough talks because I stay "
        "quiet at first, though I actually just take a breather before talking.\"` still emits "
        "`conflict:avoid` alongside `conflict:cool-off-then-talk`.",
        "2. **Zero-overlap paraphrase recall (`0.25`):** `compute_reasoning_similarity` misses "
        "paraphrased values that share neither tokens nor theme regexes (`sb-02`, `sb-03`, "
        "`sb-05`–`sb-08`).",
        "3. **Negation-blind token overlap:** `sb-09`–`sb-11` prove both lexical overlap and raw "
        "embeddings score high on opposite-polarity sentences (`love` vs `hate planning`). Stance "
        "direction therefore MUST stay driven solely by the user's explicit Agree/Disagree/Mixed "
        "choice.",
        "4. **Small internal eval & synthetic cohort:** Only 90 labelled English texts and 31 "
        "fictional student profiles; real campus deployment needs a larger independent eval set.",
        "",
        "Regenerate this report and charts with:",
        "",
        "```bash",
        "cd backend && .venv/bin/python -m scripts.generate_eval_report",
        "```",
        "",
    ]
    return "\n".join(lines)


def generate_report() -> None:
    CHARTS_DIR.mkdir(parents=True, exist_ok=True)
    iaa = compute_inter_labeller_agreement(load_eval_dataset()).model_dump()
    ext = evaluate_extractor()
    sem = json.loads(SEMANTIC_RESULTS_PATH.read_text(encoding="utf-8"))

    iaa_map = {d["dimension"]: d["agreement_rate"] for d in iaa["by_dimension"]}
    iaa_vs_ext = [
        (d.dimension, float(iaa_map[d.dimension]), float(d.f1)) for d in ext.by_dimension
    ]
    (CHARTS_DIR / "iaa_vs_extractor.svg").write_text(
        _render_grouped_bar_svg(
            "Human Agreement Ceiling vs. Python Rule Extractor F1",
            "90-item internal English corpus (no Hinglish)",
            iaa_vs_ext,
            "Human IAA rate",
            "Extractor micro F1",
        ),
        encoding="utf-8",
    )

    trap_rows = [
        ("Quote-span exactness", ext.quote_span_valid_rate),
        ("Past-vs-present shifts", ext.past_present_rate),
        ("Plain-vs-dramatic fairness", ext.fairness_pair_rate),
        ("Typo & slang robustness", ext.typo_slang_rate),
        ("Crisis safety isolation", ext.crisis_safety_rate),
        ("Unknown preservation", ext.unknown_preservation_rate),
        ("Negation traps (ev-067 miss)", ext.negation_trap_rate),
    ]
    (CHARTS_DIR / "trap_and_fairness_rates.svg").write_text(
        _render_single_bar_svg(
            "Linguistic Trap, Fairness & Safety Pass Rates",
            "Exact pass rates on internal English evaluation set",
            trap_rows,
        ),
        encoding="utf-8",
    )

    traps = [c for c in sem["cases"] if c["kind"] == "direction_trap"]
    paras = [c for c in sem["cases"] if c["kind"] == "paraphrase"]
    r_m = sem["metrics"]["rule"]
    e_m = sem["metrics"]["embedding_combined"]
    sem_rows = [
        ("Precision", float(r_m["precision"]), float(e_m["precision"])),
        ("Recall", float(r_m["recall"]), float(e_m["recall"])),
        ("F1 score", float(r_m["f1"]), float(e_m["f1"])),
        (
            "Trap mean sim",
            sum(float(c["rule"]) for c in traps) / len(traps),
            sum(float(c["combined"]) for c in traps) / len(traps),
        ),
        (
            "Paraphrase mean",
            sum(float(c["rule"]) for c in paras) / len(paras),
            sum(float(c["combined"]) for c in paras) / len(paras),
        ),
    ]
    (CHARTS_DIR / "rules_vs_embeddings.svg").write_text(
        _render_grouped_bar_svg(
            "Rules vs. BAAI/bge-small-en-v1.5 (Decision: DROP)",
            "16-pair paraphrase & opposite-direction benchmark",
            sem_rows,
            "RuleSimilarityProvider",
            "Rules + Embedding",
        ),
        encoding="utf-8",
    )

    REPORT_PATH.write_text(_build_markdown(iaa, ext, sem), encoding="utf-8")


if __name__ == "__main__":
    generate_report()
    print(f"Generated {REPORT_PATH} and SVG charts in {CHARTS_DIR}")
