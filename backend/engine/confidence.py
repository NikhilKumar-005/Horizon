from dataclasses import dataclass
from typing import Literal

from schemas.matching import StageDiagnostics
from schemas.signals import ProfileSignalAggregation, QualitativeBand, SignalDimension
from schemas.student import StudentProfile

from engine.signals.profile_signals import aggregate_profile_signals


@dataclass(frozen=True, slots=True)
class UserConfidenceAssessment:
    tier: Literal["Emerging", "Solid", "Strong"]
    insufficient_evidence: bool
    missing_prompts: tuple[str, ...]
    signal_aggregation: ProfileSignalAggregation | None = None


def assess_anchor_confidence(
    anchor: StudentProfile,
    signal_agg: ProfileSignalAggregation | None = None,
) -> UserConfidenceAssessment:
    missing_prompts: list[str] = []

    if not anchor.interests:
        missing_prompts.append("Share two things you are genuinely curious about")
    if not anchor.values:
        missing_prompts.append("Name one or two values you refuse to compromise on")
    if not anchor.coping_style.strip():
        missing_prompts.append("Tell us how you regulate stress during hard weeks")
    if not anchor.communication_style.strip():
        missing_prompts.append("Note your preferred rhythm for conversations")
    if not anchor.goals:
        missing_prompts.append("Add one concrete goal for this semester")

    insights = anchor.insights or []
    stances = anchor.stances or []
    rich_insights = [item for item in insights if len(item.quote.strip()) >= 25]
    confirmed_insights = [item for item in insights if item.user_confirmed]
    reasoned_stances = [item for item in stances if len(item.reasoning.strip()) >= 15]
    disputed_count = len(anchor.mbti_profile.disputed) if anchor.mbti_profile else 0

    populated_sections = (
        (1 if len(anchor.mbti) == 4 else 0)
        + (1 if anchor.interests else 0)
        + (1 if anchor.values else 0)
        + (1 if anchor.goals else 0)
        + (1 if anchor.coping_style.strip() else 0)
        + (1 if anchor.communication_style.strip() else 0)
        + (1 if anchor.strengths else 0)
    )

    contradictory_unresolved = (
        disputed_count >= 3 and (len(rich_insights) + len(reasoned_stances)) < 2
    )
    has_rich_guide_data = bool(insights or stances)
    effective_depth = (
        len(rich_insights) * 1.4
        + len(confirmed_insights) * 0.6
        + len(reasoned_stances) * 1.3
        + float(anchor.depth or 0) * 0.4
    )

    legacy_thin = not has_rich_guide_data and (
        anchor.answered_count < 6 or populated_sections < 3
    )
    guide_thin = has_rich_guide_data and effective_depth < 2.2 and anchor.answered_count < 6

    agg = signal_agg or aggregate_profile_signals(anchor)
    core_dims: tuple[SignalDimension, ...] = (
        "coping",
        "communication",
        "conflict",
        "orientation",
    )
    mixed_core_dims = sum(
        [1 for dim in core_dims if dim in agg.dimensions and agg.dimensions[dim].status == "mixed"]
    )
    signal_contradiction_halt = agg.crisis_triggered or (
        mixed_core_dims >= 2
        and agg.established_count == 0
        and len(anchor.scenario_answers or []) >= 2
    )

    if legacy_thin or guide_thin or contradictory_unresolved or signal_contradiction_halt:
        if agg.crisis_triggered:
            prompts = [
                "Take care of yourself first; pause matching and reach out to campus support."
            ]
        elif signal_contradiction_halt and agg.follow_ups:
            prompts = [agg.follow_ups[0].prompt, *missing_prompts]
        elif contradictory_unresolved:
            prompts = [
                'You flagged several rough-sketch tendencies as "Not quite" — talk with the '
                "Guide a little more so we rely on your real words",
                *missing_prompts,
            ]
        elif missing_prompts:
            prompts = missing_prompts
        else:
            prompts = [
                "Talk with the Guide for a couple more exchanges so every match rests on "
                "concrete examples"
            ]
        return UserConfidenceAssessment(
            tier="Emerging",
            insufficient_evidence=True,
            missing_prompts=tuple(prompts),
            signal_aggregation=agg,
        )

    if (
        anchor.answered_count >= 11
        and populated_sections >= 5
        and (not has_rich_guide_data or effective_depth >= 6.5)
    ):
        return UserConfidenceAssessment(
            tier="Strong",
            insufficient_evidence=False,
            missing_prompts=tuple(missing_prompts),
            signal_aggregation=agg,
        )

    return UserConfidenceAssessment(
        tier="Solid",
        insufficient_evidence=False,
        missing_prompts=tuple(missing_prompts),
        signal_aggregation=agg,
    )


def evaluate_pair_confidence(
    anchor: StudentProfile,
    candidate: StudentProfile,
    all_stage_evidence_count: int,
) -> StageDiagnostics:
    min_answered = min(anchor.answered_count, candidate.answered_count)
    anchor_depth = (
        len(anchor.insights or []) + len(anchor.stances or []) + int(anchor.depth or 0)
    )
    cand_depth = (
        len(candidate.insights or []) + len(candidate.stances or []) + int(candidate.depth or 0)
    )

    strong_depth = (
        min_answered >= 13
        and all_stage_evidence_count >= 5
        and (anchor_depth == 0 or cand_depth == 0 or min(anchor_depth, cand_depth) >= 6)
    )

    tier: Literal["Emerging", "Solid", "Strong"]
    band: QualitativeBand
    dot_level: Literal[2, 3, 4]
    if strong_depth:
        tier = "Strong"
        band = "strong"
        internal_score = 0.94
        dot_level = 4
    elif min_answered >= 8 and all_stage_evidence_count >= 3:
        tier = "Solid"
        band = "moderate"
        internal_score = 0.72
        dot_level = 3
    else:
        tier = "Emerging"
        band = "weak"
        internal_score = 0.45
        dot_level = 2

    summary = (
        f"Backed by {all_stage_evidence_count} grounded cross-section signals from both students."
        if tier == "Strong"
        else "Solid multi-signal evidence across several completed prompts and stances."
        if tier == "Solid"
        else "Early evidence — talking further with the Guide will sharpen explanations."
    )

    return StageDiagnostics(
        stage="confidence",
        label="6. Confidence & Evidence",
        status=tier,
        band=band,
        dot_level=dot_level,
        summary=summary,
        evidence_count=all_stage_evidence_count,
        internal_score=internal_score,
        evidence=(),
    )
