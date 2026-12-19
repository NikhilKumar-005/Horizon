import json
from functools import lru_cache
from pathlib import Path

from engine.signals.taxonomy import ALL_SIGNAL_DIMENSIONS
from schemas.signals import SignalDimension
from sklearn.metrics import cohen_kappa_score

from eval.types import (
    DimensionAgreementStat,
    DisagreementCase,
    EvalDatasetFile,
    EvalItem,
    EvalLabel,
    InterLabellerReport,
)

_EVAL_DATASET_PATH = Path(__file__).resolve().parent / "eval_dataset.json"


@lru_cache(maxsize=1)
def load_eval_dataset() -> tuple[EvalItem, ...]:
    raw = json.loads(_EVAL_DATASET_PATH.read_text(encoding="utf-8"))
    parsed = EvalDatasetFile.model_validate(raw)
    return parsed.items


def _label_signature(labels: tuple[EvalLabel, ...]) -> str:
    if not labels:
        return "__none__"
    return "|".join(sorted(f"{label.dimension}:{label.value}" for label in labels))


def _primary_key(labels: tuple[EvalLabel, ...]) -> str:
    if not labels:
        return "__none__"
    first = sorted(labels, key=lambda item: f"{item.dimension}:{item.value}")[0]
    return f"{first.dimension}:{first.value}"


def _safe_kappa(seq_a: list[str], seq_b: list[str]) -> float:
    if not seq_a:
        return 1.0
    if len(set(seq_a) | set(seq_b)) <= 1:
        return 1.0
    score = float(cohen_kappa_score(seq_a, seq_b))
    if score != score:  # NaN guard
        return 1.0
    return round(score, 3)


def _compute_dimension_stat(
    items: tuple[EvalItem, ...], dimension: SignalDimension
) -> DimensionAgreementStat:
    seq_a: list[str] = []
    seq_b: list[str] = []

    for item in items:
        label_a = next((lbl for lbl in item.labeller_a if lbl.dimension == dimension), None)
        label_b = next((lbl for lbl in item.labeller_b if lbl.dimension == dimension), None)
        if label_a is None and label_b is None:
            continue
        seq_a.append(label_a.value if label_a is not None else "__absent__")
        seq_b.append(label_b.value if label_b is not None else "__absent__")

    count = len(seq_a)
    matches = sum(1 for a, b in zip(seq_a, seq_b, strict=True) if a == b)
    rate = round(matches / count, 3) if count > 0 else 1.0
    return DimensionAgreementStat(
        dimension=dimension,
        item_count=count,
        exact_agreement_count=matches,
        agreement_rate=rate,
        kappa=_safe_kappa(seq_a, seq_b),
    )


def compute_inter_labeller_agreement(items: tuple[EvalItem, ...]) -> InterLabellerReport:
    """Compute dual-annotator IAA via exact agreement and scikit-learn Cohen kappa."""
    seq_a = [_primary_key(item.labeller_a) for item in items]
    seq_b = [_primary_key(item.labeller_b) for item in items]
    exact_matches = sum(1 for a, b in zip(seq_a, seq_b, strict=True) if a == b)

    disagreements: list[DisagreementCase] = []
    for item in items:
        if _label_signature(item.labeller_a) != _label_signature(item.labeller_b):
            disagreements.append(
                DisagreementCase(
                    id=item.id,
                    text=item.text,
                    labeller_a=item.labeller_a,
                    labeller_b=item.labeller_b,
                    note=item.disagreement_note
                    or "Secondary label or nuance boundary differed between annotators.",
                )
            )

    total = len(items)
    by_dim = tuple(_compute_dimension_stat(items, dim) for dim in ALL_SIGNAL_DIMENSIONS)
    return InterLabellerReport(
        total_items=total,
        exact_primary_agreements=exact_matches,
        overall_agreement_rate=round(exact_matches / total, 3) if total > 0 else 1.0,
        overall_kappa=_safe_kappa(seq_a, seq_b),
        by_dimension=by_dim,
        disagreements=tuple(disagreements),
    )


def format_agreement_summary(report: InterLabellerReport) -> str:
    lines = [
        f"Inter-Labeller Agreement Baseline ({report.total_items} items, English-only)",
        f"Overall primary agreement: {report.exact_primary_agreements}/{report.total_items} "
        f"({report.overall_agreement_rate * 100:.1f}%), Cohen kappa = {report.overall_kappa}",
        "By dimension:",
        *[
            f"  - {dim.dimension}: {dim.exact_agreement_count}/{dim.item_count} agree "
            f"(rate={dim.agreement_rate}, kappa={dim.kappa})"
            for dim in report.by_dimension
        ],
        f"Disagreements captured: {len(report.disagreements)}",
    ]
    return "\n".join(lines)


if __name__ == "__main__":
    print(format_agreement_summary(compute_inter_labeller_agreement(load_eval_dataset())))
