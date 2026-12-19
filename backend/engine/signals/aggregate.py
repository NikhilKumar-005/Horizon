from collections import defaultdict
from typing import Literal

from schemas.signals import (
    AnySignalValue,
    DimensionAggregate,
    FollowUpRequest,
    MaturityMarkerSummary,
    MaturitySignalValue,
    QualitativeBand,
    ReasoningOutcome,
    Signal,
    SignalDimension,
    SignalOverride,
    SignalStatus,
)

from engine.signals.priors import CONTRADICTION_PAIRS, plain_signal_phrase

_CORE_DIMENSIONS: tuple[SignalDimension, ...] = (
    "coping",
    "communication",
    "conflict",
    "orientation",
)

_MATURITY_VALUES: tuple[MaturitySignalValue, ...] = (
    "perspective-taking",
    "ownership",
    "repair-after-conflict",
    "boundary-setting",
    "asking-for-help",
    "tolerance-of-disagreement",
)

_WEIGHT_POINTS = {"weak": 1, "moderate": 2, "strong": 3}
_SOURCE_POINTS = {"mbti-prior": 1, "text": 2, "scenario": 3}


def _score_candidate_value(
    signals: list[Signal], confirmed_answers: set[str]
) -> tuple[int, int, int]:
    unique_answers = {s.answer_id for s in signals if s.source != "mbti-prior"}
    weight_sum = sum(
        _WEIGHT_POINTS[s.strength]
        + _SOURCE_POINTS[s.source]
        + (2 if s.answer_id in confirmed_answers else 0)
        for s in signals
    )
    return (len(unique_answers), weight_sum, len(signals))


def _detect_contradiction(
    dimension: SignalDimension,
    substantive: list[Signal],
) -> tuple[Signal, Signal] | None:
    by_value: dict[str, list[Signal]] = defaultdict(list)
    for sig in substantive:
        by_value[str(sig.value)].append(sig)

    for pair in CONTRADICTION_PAIRS.get(dimension, ()):
        a_val, b_val = sorted(pair)
        if a_val in by_value and b_val in by_value:
            sig_a = max(by_value[a_val], key=lambda s: (_SOURCE_POINTS[s.source], len(s.quote)))
            sig_b = max(by_value[b_val], key=lambda s: (_SOURCE_POINTS[s.source], len(s.quote)))
            return sig_a, sig_b
    return None


def _build_follow_up(dimension: SignalDimension, sig_a: Signal, sig_b: Signal) -> FollowUpRequest:
    source_a = "your scenario choice" if sig_a.source == "scenario" else "one of your notes"
    source_b = "your scenario choice" if sig_b.source == "scenario" else "your story"
    prompt = (
        f"On {dimension}, {source_a} pointed toward {plain_signal_phrase(str(sig_a.value))}, "
        f"while {source_b} sounded closer to {plain_signal_phrase(str(sig_b.value))}. "
        "Which feels more true for you day to day?"
    )
    return FollowUpRequest(
        dimension=dimension,
        conflicting_values=(str(sig_a.value), str(sig_b.value)),
        evidence_quotes=(sig_a.quote, sig_b.quote),
        prompt=prompt,
    )


def _aggregate_dimension(
    dimension: SignalDimension,
    all_dim_signals: list[Signal],
    overrides_by_dim: dict[SignalDimension, SignalOverride],
    confirmed_answers: set[str],
) -> tuple[DimensionAggregate, FollowUpRequest | None]:
    sorted_sigs = tuple(
        sorted(all_dim_signals, key=lambda s: (-_SOURCE_POINTS[s.source], s.answer_id, s.rule_id))
    )

    override = overrides_by_dim.get(dimension)
    if override is not None:
        confirmed_answers_for_val = {
            s.answer_id for s in sorted_sigs if s.value == override.confirmed_value
        }
        return (
            DimensionAggregate(
                dimension=dimension,
                status="established",
                primary_value=override.confirmed_value,
                candidate_values=(override.confirmed_value,),
                distinct_answer_ids=max(1, len(confirmed_answers_for_val)),
                user_confirmed=True,
                evidence=sorted_sigs,
            ),
            None,
        )

    substantive = [s for s in sorted_sigs if s.source != "mbti-prior"]
    if not substantive:
        mbti_only = [s for s in sorted_sigs if s.source == "mbti-prior"]
        if not mbti_only:
            return (
                DimensionAggregate(
                    dimension=dimension,
                    status="unknown",
                    primary_value=None,
                    candidate_values=(),
                    distinct_answer_ids=0,
                    evidence=(),
                ),
                None,
            )
        return (
            DimensionAggregate(
                dimension=dimension,
                status="emerging",
                primary_value=mbti_only[0].value,
                candidate_values=(mbti_only[0].value,),
                distinct_answer_ids=0,
                evidence=tuple(mbti_only),
            ),
            None,
        )

    contradiction = _detect_contradiction(dimension, substantive)
    grouped: dict[AnySignalValue, list[Signal]] = defaultdict(list)
    for sig in substantive:
        grouped[sig.value].append(sig)

    ranked_vals = sorted(
        grouped.keys(),
        key=lambda val: _score_candidate_value(grouped[val], confirmed_answers),
        reverse=True,
    )

    if contradiction is not None:
        follow_up = _build_follow_up(dimension, contradiction[0], contradiction[1])
        return (
            DimensionAggregate(
                dimension=dimension,
                status="mixed",
                primary_value=None,
                candidate_values=tuple(ranked_vals),
                distinct_answer_ids=len({s.answer_id for s in substantive}),
                evidence=sorted_sigs,
            ),
            follow_up,
        )

    lead_value = ranked_vals[0]
    lead_answers = {s.answer_id for s in grouped[lead_value]}
    status: SignalStatus = "established" if len(lead_answers) >= 2 else "emerging"
    confirmed_hit = any(ans in confirmed_answers for ans in lead_answers)

    return (
        DimensionAggregate(
            dimension=dimension,
            status=status,
            primary_value=lead_value,
            candidate_values=tuple(ranked_vals),
            distinct_answer_ids=len(lead_answers),
            user_confirmed=confirmed_hit,
            evidence=sorted_sigs,
        ),
        None,
    )


def _aggregate_maturity(all_signals: list[Signal]) -> tuple[MaturityMarkerSummary, ...]:
    by_marker: dict[MaturitySignalValue, list[Signal]] = defaultdict(list)
    for sig in all_signals:
        if sig.dimension == "maturity":
            by_marker[sig.value].append(sig)  # type: ignore[index]

    summaries: list[MaturityMarkerSummary] = []
    for marker in _MATURITY_VALUES:
        sigs = tuple(by_marker.get(marker, []))
        if not sigs:
            continue
        summaries.append(
            MaturityMarkerSummary(
                marker=marker,
                present=True,
                distinct_answer_ids=len({s.answer_id for s in sigs if s.source != "mbti-prior"}),
                evidence=sigs,
            )
        )
    return tuple(summaries)


def aggregate_signals(
    signals: list[Signal],
    overrides: tuple[SignalOverride, ...] = (),
    confirmed_answer_ids: set[str] | None = None,
    stance_reasoning_outcomes: dict[str, ReasoningOutcome] | None = None,
    extra_substantive_answers: int = 0,
) -> tuple[
    dict[SignalDimension, DimensionAggregate],
    tuple[MaturityMarkerSummary, ...],
    tuple[FollowUpRequest, ...],
    Literal["Emerging", "Solid", "Strong"],
    QualitativeBand,
    int,
    int,
]:
    """Merge scenario, text, and MBTI-prior signals with strict corroboration rules."""
    confirmed_set = confirmed_answer_ids or set()
    overrides_map = {item.dimension: item for item in overrides}

    by_dim: dict[SignalDimension, list[Signal]] = defaultdict(list)
    for sig in signals:
        by_dim[sig.dimension].append(sig)

    dimensions: dict[SignalDimension, DimensionAggregate] = {}
    follow_ups: list[FollowUpRequest] = []
    for dim in (*_CORE_DIMENSIONS, "reasoning", "maturity"):
        agg, follow = _aggregate_dimension(dim, by_dim.get(dim, []), overrides_map, confirmed_set)
        dimensions[dim] = agg
        if follow is not None:
            follow_ups.append(follow)

    maturity_markers = _aggregate_maturity(signals)
    substantive_answer_ids = {s.answer_id for s in signals if s.source != "mbti-prior"}
    distinct_substantive = len(substantive_answer_ids) + max(0, extra_substantive_answers)
    established_count = sum(1 for d in _CORE_DIMENSIONS if dimensions[d].status == "established")
    emerging_plus_count = sum(
        1
        for d in _CORE_DIMENSIONS
        if dimensions[d].status in {"established", "emerging"}
        and dimensions[d].distinct_answer_ids > 0
    )
    mixed_count = sum(1 for d in _CORE_DIMENSIONS if dimensions[d].status == "mixed")
    confirmed_count = len(confirmed_set) + len(overrides)

    # Fairness guard: purely distinct corroborated answers and dimensions — never word count
    evidence_level: Literal["Emerging", "Solid", "Strong"]
    if (established_count >= 3 and distinct_substantive >= 4 and mixed_count <= 1) or (
        established_count >= 2 and confirmed_count >= 2 and distinct_substantive >= 4
    ):
        evidence_level = "Strong"
        confidence_band: QualitativeBand = "strong"
    elif (
        (established_count >= 1 and emerging_plus_count >= 3 and distinct_substantive >= 3)
        or (established_count >= 2 and distinct_substantive >= 2)
        or (confirmed_count >= 2 and emerging_plus_count >= 2 and distinct_substantive >= 2)
    ):
        evidence_level = "Solid"
        confidence_band = "moderate"
    else:
        evidence_level = "Emerging"
        if distinct_substantive < 2 or (mixed_count >= 2 and established_count == 0):
            confidence_band = "insufficient"
        else:
            confidence_band = "weak"

    has_rich_stances = bool(
        stance_reasoning_outcomes and len(stance_reasoning_outcomes) >= 3
    )
    if evidence_level == "Emerging" and has_rich_stances and distinct_substantive >= 3:
        evidence_level = "Solid"
        confidence_band = "moderate"

    return (
        dimensions,
        maturity_markers,
        tuple(follow_ups),
        evidence_level,
        confidence_band,
        distinct_substantive,
        established_count,
    )
