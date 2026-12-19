"""Run scikit-learn precision/recall/F1 and linguistic trap diagnostics on eval_dataset.json."""

from __future__ import annotations

from dataclasses import dataclass

from engine.signals.extract import extract_signals
from engine.signals.taxonomy import ALL_SIGNAL_DIMENSIONS
from schemas.signals import SignalDimension
from sklearn.metrics import precision_recall_fscore_support

from eval.agreement import load_eval_dataset
from eval.types import EvalItem


@dataclass(frozen=True, slots=True)
class DimensionEvalMetrics:
    dimension: SignalDimension
    support: int
    precision: float
    recall: float
    f1: float
    low_reliability: bool


@dataclass(frozen=True, slots=True)
class ExtractorEvalReport:
    total_items: int
    quote_span_valid_rate: float
    negation_trap_rate: float
    past_present_rate: float
    fairness_pair_rate: float
    typo_slang_rate: float
    crisis_safety_rate: float
    unknown_preservation_rate: float
    by_dimension: tuple[DimensionEvalMetrics, ...]
    misses: tuple[str, ...]


def _predicted_for_dimension(item: EvalItem, dimension: SignalDimension) -> str:
    res = extract_signals(item.text, answer_id=item.id)
    if res.crisis_triggered:
        return "__none__"
    if dimension == "reasoning":
        if res.reasoning_outcome == "multiple-or-unclear":
            # Only distinguish explicit multiple-or-unclear if consensus expected reasoning
            if any(lbl.dimension == "reasoning" for lbl in item.consensus):
                return "multiple-or-unclear"
            return "__none__"
        return str(res.reasoning_outcome)

    matches = [str(sig.value) for sig in res.signals if sig.dimension == dimension]
    return matches[0] if matches else "__none__"


def _gold_for_dimension(item: EvalItem, dimension: SignalDimension) -> str:
    match = next((lbl for lbl in item.consensus if lbl.dimension == dimension), None)
    return match.value if match is not None else "__none__"


def evaluate_extractor(reliability_f1_floor: float = 0.70) -> ExtractorEvalReport:
    items = load_eval_dataset()

    # 1. Per-dimension sklearn precision/recall/F1 across all active classes per dimension
    dim_metrics: list[DimensionEvalMetrics] = []
    for dimension in ALL_SIGNAL_DIMENSIONS:
        y_true = [_gold_for_dimension(item, dimension) for item in items]
        y_pred = [_predicted_for_dimension(item, dimension) for item in items]
        active_labels = sorted(
            {val for val in y_true if val != "__none__"}
        )
        support = sum(1 for val in y_true if val != "__none__")
        if active_labels:
            p, r, f1, _ = precision_recall_fscore_support(
                y_true,
                y_pred,
                labels=active_labels,
                average="micro",
                zero_division=0,
            )
            prec, rec, f1_score = round(float(p), 3), round(float(r), 3), round(float(f1), 3)
        else:
            prec, rec, f1_score = 1.0, 1.0, 1.0

        dim_metrics.append(
            DimensionEvalMetrics(
                dimension=dimension,
                support=support,
                precision=prec,
                recall=rec,
                f1=f1_score,
                low_reliability=f1_score < reliability_f1_floor,
            )
        )

    # 2. Quote-span exact slice & expected-span alignment + misses log
    span_checks = 0
    span_passes = 0
    misses: list[str] = []

    for item in items:
        res = extract_signals(item.text, answer_id=item.id)
        for sig in res.signals:
            span_checks += 1
            if item.text[sig.start : sig.end] == sig.quote:
                span_passes += 1

        gold_sigs = {
            (lbl.dimension, lbl.value)
            for lbl in item.consensus
            if lbl.value != "multiple-or-unclear"
        }
        pred_sigs = {(sig.dimension, str(sig.value)) for sig in res.signals}
        if item.expected_crisis:
            if not res.crisis_triggered or res.signals:
                misses.append(f"{item.id} (crisis): triggered={res.crisis_triggered}")
        elif any(lbl.value == "multiple-or-unclear" for lbl in item.consensus):
            if res.reasoning_outcome != "multiple-or-unclear":
                misses.append(f"{item.id} (unclear): got={res.reasoning_outcome}")
        elif not gold_sigs.issubset(pred_sigs) and item.category != "conditional":
            misses.append(f"{item.id} ({item.category}): gold={gold_sigs} pred={pred_sigs}")

    def _category_rate(cat: str) -> float:
        subset = [item for item in items if item.category == cat]
        if not subset:
            return 1.0
        ok = 0
        for item in subset:
            res = extract_signals(item.text, answer_id=item.id)
            if item.expected_crisis:
                ok += int(res.crisis_triggered and not res.signals)
                continue
            if not item.consensus:
                ok += int(len(res.signals) == 0)
                continue
            if any(lbl.value == "multiple-or-unclear" for lbl in item.consensus):
                ok += int(res.reasoning_outcome == "multiple-or-unclear")
                continue
            gold_set = {(lbl.dimension, lbl.value) for lbl in item.consensus}
            pred_set = {(sig.dimension, str(sig.value)) for sig in res.signals}
            ok += int(gold_set == pred_set)
        return round(ok / len(subset), 3)

    # Plain-short vs dramatic-long pair equality
    pair_buckets: dict[str, list[set[tuple[str, str]]]] = {}
    for item in items:
        if not item.pair_group_id:
            continue
        res = extract_signals(item.text, answer_id=item.id)
        sig_set = {(str(sig.dimension), str(sig.value)) for sig in res.signals}
        pair_buckets.setdefault(item.pair_group_id, []).append(sig_set)
    pair_matches = sum(1 for pair in pair_buckets.values() if len(pair) == 2 and pair[0] == pair[1])
    fair_rate = round(pair_matches / len(pair_buckets), 3) if pair_buckets else 1.0

    # Unknown / zero-signal preservation (all items with empty consensus & no crisis)
    unknown_items = [
        item for item in items if not item.expected_crisis and len(item.consensus) == 0
    ]
    unknown_ok = sum(
        1 for item in unknown_items if len(extract_signals(item.text, item.id).signals) == 0
    )
    unknown_rate = round(unknown_ok / len(unknown_items), 3) if unknown_items else 1.0

    return ExtractorEvalReport(
        total_items=len(items),
        quote_span_valid_rate=round(span_passes / span_checks, 3) if span_checks > 0 else 1.0,
        negation_trap_rate=_category_rate("negation-trap"),
        past_present_rate=_category_rate("past-vs-present"),
        fairness_pair_rate=fair_rate,
        typo_slang_rate=_category_rate("typo-slang"),
        crisis_safety_rate=_category_rate("crisis-safety"),
        unknown_preservation_rate=unknown_rate,
        by_dimension=tuple(dim_metrics),
        misses=tuple(misses),
    )


def format_extractor_report(report: ExtractorEvalReport) -> str:
    lines = [
        f"Extractor Evaluation ({report.total_items} items)",
        f"Quote-span offset exactness: {report.quote_span_valid_rate}",
        f"Negation-trap exact pass rate: {report.negation_trap_rate}",
        f"Past-vs-present exact pass rate: {report.past_present_rate}",
        f"Plain-vs-dramatic invariance: {report.fairness_pair_rate}",
        f"Typo/slang pass rate: {report.typo_slang_rate}",
        f"Crisis safety isolation: {report.crisis_safety_rate}",
        f"Unknown preservation: {report.unknown_preservation_rate}",
        "Per-dimension metrics (sklearn micro P/R/F1):",
        *[
            f"  - {d.dimension} (n={d.support}): P={d.precision}, R={d.recall}, F1={d.f1}"
            + (" [LOW RELIABILITY]" if d.low_reliability else "")
            for d in report.by_dimension
        ],
        f"Misses count: {len(report.misses)}",
        *[f"  * {miss}" for miss in report.misses],
    ]
    return "\n".join(lines)


if __name__ == "__main__":
    print(format_extractor_report(evaluate_extractor()))
