import re
from typing import Literal

from schemas.matching import (
    EvidenceItem,
    EvidenceSourceRef,
    QualitativeStageStatus,
    StageDiagnostics,
)
from schemas.signals import ProfileSignalAggregation, QualitativeBand
from schemas.student import StudentProfile

from engine.signals.similarity_provider import DEFAULT_RULE_PROVIDER, SimilarityProvider
from engine.stages.stance_helpers import evaluate_stance_pairs, resolve_consent_field
from engine.stages.text_helpers import detect_value_axes

_AXIS_LABELS: dict[str, str] = {
    "humility": "intellectual humility and updating views with evidence",
    "craft_rigor": "patient craftsmanship and verifiable depth",
    "human_dignity": "human dignity and empathy over performance",
    "candor_debate": "direct intellectual candor and sharpening premises",
    "reliability": "dependable follow-through and keeping teammate promises",
    "experimentation": "open experimentation and testing rough prototypes safely",
    "hustle_aggression": "aggressive speed and debate-to-win culture",
}

_AXIS_QUOTE_RX: dict[str, re.Pattern[str]] = {
    "humility": re.compile(r"humil|uncertain|admit|wrong|ego|counterexample|complex", re.I),
    "craft_rigor": re.compile(r"craft|rigor|precision|verif|patience|fundamentals", re.I),
    "human_dignity": re.compile(r"dignity|empath|inclusive|lived|human|safety|nuance", re.I),
    "candor_debate": re.compile(r"candor|honest|direct|debate|sparring|premise", re.I),
    "reliability": re.compile(r"reliab|promise|commit|depend|show", re.I),
    "experimentation": re.compile(r"experiment|prototype|playful|rough", re.I),
    "hustle_aggression": re.compile(r"winning|aggress", re.I),
}


def _with_value_insights(profile: StudentProfile) -> StudentProfile:
    insights = profile.insights or []
    if not insights:
        return profile
    extra = [
        f"{item.interpretation} {item.quote}"
        for item in insights
        if item.theme in {"Values", "Disagreement"}
    ]
    return profile.model_copy(update={"values": [*profile.values, *extra]})


def evaluate_philosophical_alignment(
    anchor: StudentProfile,
    candidate: StudentProfile,
    similarity_provider: SimilarityProvider = DEFAULT_RULE_PROVIDER,
    anchor_signals: ProfileSignalAggregation | None = None,
    candidate_signals: ProfileSignalAggregation | None = None,
) -> StageDiagnostics:
    a_consent = resolve_consent_field(
        anchor,
        "Values",
        anchor.values[0] if anchor.values else anchor.conflict_style,
        "Personal values shared privately",
    )
    b_consent = resolve_consent_field(
        candidate,
        "Values",
        candidate.values[0] if candidate.values else candidate.conflict_style,
        "Personal values shared privately",
    )

    a_axes = detect_value_axes(_with_value_insights(anchor))
    b_axes = detect_value_axes(_with_value_insights(candidate))
    evidence: list[EvidenceItem] = []

    a_quiet = "humility" in a_axes or "human_dignity" in a_axes
    b_quiet = "humility" in b_axes or "human_dignity" in b_axes
    value_friction = (a_quiet and "hustle_aggression" in b_axes) or (
        b_quiet and "hustle_aggression" in a_axes
    )

    positive_axes = [
        ax for ax in a_axes if ax != "hustle_aggression" and ax in b_axes
    ]

    for ax in positive_axes[:2]:
        rx = _AXIS_QUOTE_RX[ax]
        matched_a = (
            a_consent.quote_for_display
            if a_consent.visibility == "matching_only"
            else next((v for v in anchor.values if rx.search(v)), a_consent.quote_for_display)
        )
        matched_b = (
            b_consent.quote_for_display
            if b_consent.visibility == "matching_only"
            else next((v for v in candidate.values if rx.search(v)), b_consent.quote_for_display)
        )
        evidence.append(
            EvidenceItem(
                id=f"pa-{anchor.id}-{candidate.id}-{ax}",
                stage="philosophicalAlignment",
                section="alignedPerspectives",
                claim_type="value-axis-alignment",
                kind="positive",
                band="strong",
                claim=f"You both anchor decisions in {_AXIS_LABELS[ax]}.",
                from_answers=EvidenceSourceRef(
                    anchor_field="Values",
                    anchor_quote=matched_a,
                    anchor_visibility=a_consent.visibility,
                    candidate_field="Values",
                    candidate_quote=matched_b,
                    candidate_visibility=b_consent.visibility,
                ),
            )
        )

    stance_eval = evaluate_stance_pairs(
        anchor,
        candidate,
        provider=similarity_provider,
        anchor_signals=anchor_signals,
        candidate_signals=candidate_signals,
    )
    evidence.extend(stance_eval.aligned_evidence[:2])

    base_score = min(0.86, 0.3 + len(positive_axes) * 0.2) if positive_axes else 0.28
    internal_score = min(1.0, base_score + stance_eval.aligned_score_delta)

    if value_friction:
        internal_score = max(0.08, internal_score - 0.55)
        evidence.append(
            EvidenceItem(
                id=f"pa-friction-{anchor.id}-{candidate.id}",
                stage="philosophicalAlignment",
                section="differences",
                claim_type="value-tension",
                kind="difference",
                band="weak",
                claim=(
                    "Tension in how fast to push vs. pausing for careful consensus "
                    "and humility — worth discussing upfront."
                ),
                from_answers=EvidenceSourceRef(
                    anchor_field="Values",
                    anchor_quote=a_consent.quote_for_display,
                    anchor_visibility=a_consent.visibility,
                    candidate_field="Values",
                    candidate_quote=b_consent.quote_for_display,
                    candidate_visibility=b_consent.visibility,
                ),
            )
        )

    status: QualitativeStageStatus = (
        "Emerging"
        if value_friction
        else "Strong"
        if internal_score >= 0.72
        else "Solid"
        if internal_score >= 0.46
        else "Emerging"
    )
    band: QualitativeBand = (
        "weak"
        if value_friction
        else "strong"
        if status == "Strong"
        else "moderate"
        if status == "Solid"
        else "weak"
    )
    dot_level: Literal[1, 2, 3, 4] = (
        1
        if value_friction
        else 4
        if internal_score >= 0.74
        else 3
        if internal_score >= 0.48
        else 2
    )

    total_aligned = len(positive_axes) + len(stance_eval.aligned_evidence)
    summary = (
        "Core values create tension around pacing and openness under debate."
        if value_friction
        else f"Aligned principles across {total_aligned} grounded values & stance themes."
        if any(e.kind == "positive" for e in evidence)
        else "Distinct philosophical stances without strong shared or clashing principles yet."
    )

    return StageDiagnostics(
        stage="philosophicalAlignment",
        label="3. Philosophical Alignment",
        status=status,
        band=band,
        dot_level=dot_level,
        summary=summary,
        evidence_count=len(evidence),
        internal_score=internal_score,
        evidence=tuple(evidence[:4]),
    )
