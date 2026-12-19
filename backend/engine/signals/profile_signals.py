from schemas.signals import (
    ProfileSignalAggregation,
    ReasoningOutcome,
    ScenarioAnswerInput,
    Signal,
    SignalOverride,
)
from schemas.student import StudentProfile

from engine.signals.aggregate import aggregate_signals
from engine.signals.extract import extract_signals_batch
from engine.signals.priors import extract_mbti_priors
from engine.signals.scenarios import map_scenario_answer_to_signals


def _empty_crisis_aggregation() -> ProfileSignalAggregation:
    return ProfileSignalAggregation(
        crisis_triggered=True,
        dimensions={},
        maturity_markers=(),
        stance_reasoning_outcomes={},
        follow_ups=(),
        evidence_level="Emerging",
        confidence_band="insufficient",
        distinct_substantive_answers=0,
        established_count=0,
        all_signals=(),
    )


def aggregate_profile_signals(
    student: StudentProfile,
    extra_scenarios: tuple[ScenarioAnswerInput, ...] = (),
    overrides: tuple[SignalOverride, ...] = (),
) -> ProfileSignalAggregation:
    """Extract and corroborate all signals across scenarios, notes, insights, stances, and MBTI."""
    collected: list[Signal] = []
    confirmed_ids: set[str] = set()
    stance_outcomes: dict[str, ReasoningOutcome] = {}
    extra_answers = 0

    batch_items: list[tuple[str, str]] = []
    # Keep track of item metadata: (kind, ref_key, word_count)
    batch_meta: list[tuple[str, str, int]] = []

    scenarios = list(student.scenario_answers or []) + list(extra_scenarios)
    for idx, ans in enumerate(scenarios):
        answer_id = f"scenario:{ans.scenario_id}:{idx}"
        collected.extend(
            map_scenario_answer_to_signals(ans.scenario_id, ans.option_id, answer_id=answer_id)
        )
        if ans.why_text and ans.why_text.strip():
            batch_items.append((ans.why_text, f"{answer_id}:why"))
            batch_meta.append(("why", answer_id, len(ans.why_text.split())))

    profile_texts: tuple[tuple[str, str], ...] = (
        ("profile:communication_style", student.communication_style),
        ("profile:coping_style", student.coping_style),
        ("profile:conflict_style", student.conflict_style),
        ("profile:life_story", student.life_story),
    )
    for answer_id, text in profile_texts:
        if text.strip():
            batch_items.append((text, answer_id))
            batch_meta.append(("profile", answer_id, len(text.split())))

    for insight in student.insights or []:
        if insight.user_confirmed:
            confirmed_ids.add(f"insight:{insight.id}")
        ins_id = f"insight:{insight.id}"
        for suffix, text in (("interp", insight.interpretation), ("quote", insight.quote)):
            batch_items.append((text, ins_id))
            batch_meta.append((f"insight_{suffix}", ins_id, len(text.split())))

    for stance in student.stances or []:
        ans_id = f"stance:{stance.statement_id}"
        batch_items.append((stance.reasoning, ans_id))
        batch_meta.append(("stance", stance.statement_id, len(stance.reasoning.split())))

    extracted = extract_signals_batch(batch_items)
    for (kind, ref_key, word_count), res in zip(batch_meta, extracted, strict=True):
        if res.crisis_triggered:
            return _empty_crisis_aggregation()
        collected.extend(res.signals)
        if kind == "stance":
            stance_outcomes[ref_key] = res.reasoning_outcome
            if not res.signals and word_count >= 4:
                extra_answers += 1
        elif (
            kind == "profile"
            and not res.signals
            and word_count >= 6
            and student.answered_count >= 6
        ):
            extra_answers += 1
        elif kind == "insight_quote" and not res.signals and word_count >= 4:
            extra_answers += 1

    collected.extend(extract_mbti_priors(student.mbti_profile))

    (
        dimensions,
        maturity_markers,
        follow_ups,
        evidence_level,
        confidence_band,
        distinct_substantive,
        established_count,
    ) = aggregate_signals(
        collected,
        overrides=overrides,
        confirmed_answer_ids=confirmed_ids,
        stance_reasoning_outcomes=stance_outcomes,
        extra_substantive_answers=extra_answers,
    )

    return ProfileSignalAggregation(
        crisis_triggered=False,
        dimensions=dimensions,
        maturity_markers=maturity_markers,
        stance_reasoning_outcomes=stance_outcomes,
        follow_ups=follow_ups,
        evidence_level=evidence_level,
        confidence_band=confidence_band,
        distinct_substantive_answers=distinct_substantive,
        established_count=established_count,
        all_signals=tuple(collected),
    )
