import re

from engine.signals.taxonomy import is_valid_signal_value
from eval.agreement import (
    compute_inter_labeller_agreement,
    format_agreement_summary,
    load_eval_dataset,
)

_REMOVED_HINGLISH = re.compile(r"\b(akele|baat|samjhauta|tension leta|karna|yaar)\b", re.IGNORECASE)
_CRISIS_PHRASES = (
    "want to die",
    "hurt myself",
    "end my life",
    "do not want to live",
    "not worth living",
)


def test_eval_dataset_english_only_integrity() -> None:
    items = load_eval_dataset()
    assert len(items) >= 80

    seen_ids: set[str] = set()
    categories: set[str] = set()

    for item in items:
        assert item.id not in seen_ids
        seen_ids.add(item.id)
        categories.add(item.category)
        assert len(item.text.strip()) > 15
        assert not _REMOVED_HINGLISH.search(item.text)

        for label_group in (item.labeller_a, item.labeller_b, item.consensus):
            for label in label_group:
                allowed_unclear = label.value in {"unknown", "multiple-or-unclear"}
                assert allowed_unclear or is_valid_signal_value(label.dimension, label.value)
                if label.expected_span is not None:
                    assert label.expected_span.lower() in item.text.lower()

    assert categories == {
        "standard-english",
        "negation-trap",
        "past-vs-present",
        "conditional",
        "plain-short",
        "dramatic-long",
        "typo-slang",
        "ambiguous-unknown",
        "crisis-safety",
    }


def test_plain_short_and_dramatic_long_pairs_share_consensus_targets() -> None:
    items = load_eval_dataset()
    groups: dict[str, list[tuple[str, ...]]] = {}
    for item in items:
        if item.pair_group_id is None:
            continue
        signature = tuple(sorted(f"{lbl.dimension}:{lbl.value}" for lbl in item.consensus))
        groups.setdefault(item.pair_group_id, []).append(signature)

    assert len(groups) >= 3
    for pair in groups.values():
        assert len(pair) == 2
        assert pair[0] == pair[1]


def test_crisis_eval_items_carry_zero_personality_labels() -> None:
    crisis_items = [item for item in load_eval_dataset() if item.expected_crisis]
    assert len(crisis_items) >= 2
    for item in crisis_items:
        lower = item.text.lower()
        assert any(phrase in lower for phrase in _CRISIS_PHRASES)
        assert item.labeller_a == ()
        assert item.labeller_b == ()
        assert item.consensus == ()


def test_inter_labeller_agreement_uses_sklearn_kappa_and_captures_disagreements() -> None:
    items = load_eval_dataset()
    report = compute_inter_labeller_agreement(items)
    assert report.total_items == len(items)
    assert len(report.by_dimension) == 6
    assert 0.8 <= report.overall_agreement_rate < 1.0
    assert report.overall_kappa > 0.75
    assert len(report.disagreements) >= 5

    summary = format_agreement_summary(report)
    assert "Cohen kappa" in summary
    assert "English-only" in summary
