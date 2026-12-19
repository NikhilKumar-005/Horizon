from typing import Literal

from schemas.matching import (
    EvidenceItem,
    EvidenceSourceRef,
    QualitativeStageStatus,
    StageDiagnostics,
)
from schemas.signals import ProfileSignalAggregation, QualitativeBand
from schemas.student import MbtiDimension, StudentProfile

from engine.signals.profile_signals import aggregate_profile_signals
from engine.stages.complementary_pairings import (
    add_signal_table_evidence,
    evaluate_coping_complement,
)
from engine.stages.stance_helpers import evaluate_stance_pairs
from engine.stages.text_helpers import detect_strength_growth_bridge, extract_semantic_domains


def _is_dim_disputed(profile: StudentProfile, dim: MbtiDimension) -> bool:
    mbti = profile.mbti_profile
    if mbti is None:
        return False
    dim_res = mbti.dims.get(dim)
    return dim in mbti.disputed or bool(dim_res and dim_res.user_disputed)


def _effective_pole(profile: StudentProfile, dim: MbtiDimension, char_idx: int) -> str:
    mbti = profile.mbti_profile
    if mbti is not None and dim in mbti.dims:
        return mbti.dims[dim].pole
    return profile.mbti[char_idx] if len(profile.mbti) == 4 else "X"


def evaluate_complementary_dynamics(
    anchor: StudentProfile,
    candidate: StudentProfile,
    anchor_signals: ProfileSignalAggregation | None = None,
    candidate_signals: ProfileSignalAggregation | None = None,
) -> StageDiagnostics:
    evidence: list[EvidenceItem] = []
    score = 0.28

    a_helps_b = detect_strength_growth_bridge(anchor, candidate)
    b_helps_a = detect_strength_growth_bridge(candidate, anchor)

    if b_helps_a is not None:
        score += 0.23
        evidence.append(
            EvidenceItem(
                id=f"comp-ba-{anchor.id}-{candidate.id}",
                stage="complementaryDynamics",
                section="complementaryDynamics",
                claim_type="strength-growth-bridge",
                kind="positive",
                band="strong",
                claim=(
                    f"{candidate.display_name} brings {b_helps_a.overlap_terms[0]}, "
                    "which directly supports where you want to stretch."
                ),
                from_answers=EvidenceSourceRef(
                    anchor_field="Growth area",
                    anchor_quote=b_helps_a.growth_quote,
                    candidate_field="Strengths",
                    candidate_quote=b_helps_a.strength_quote,
                ),
            )
        )

    if a_helps_b is not None:
        score += 0.2
        evidence.append(
            EvidenceItem(
                id=f"comp-ab-{anchor.id}-{candidate.id}",
                stage="complementaryDynamics",
                section="complementaryDynamics",
                claim_type="strength-growth-bridge",
                kind="positive",
                band="moderate",
                claim=(
                    f"Your natural edge in {a_helps_b.overlap_terms[0]} rounds out "
                    f"{candidate.display_name}'s focus nicely."
                ),
                from_answers=EvidenceSourceRef(
                    anchor_field="Strengths",
                    anchor_quote=a_helps_b.strength_quote,
                    candidate_field="Growth area",
                    candidate_quote=a_helps_b.growth_quote,
                ),
            )
        )

    score += evaluate_coping_complement(anchor, candidate, evidence)

    a_agg = anchor_signals or aggregate_profile_signals(anchor)
    b_agg = candidate_signals or aggregate_profile_signals(candidate)

    stance_eval = evaluate_stance_pairs(
        anchor, candidate, anchor_signals=a_agg, candidate_signals=b_agg
    )
    if stance_eval.complementary_evidence:
        score += stance_eval.complementary_score_delta
        evidence.extend(stance_eval.complementary_evidence[:2])

    score += add_signal_table_evidence(anchor, candidate, a_agg, b_agg, evidence)

    cand_domains = set(extract_semantic_domains([*candidate.goals, *candidate.interests]))
    cross_disc = (
        anchor.program != candidate.program
        and "project" in anchor.looking_for
        and "project" in candidate.looking_for
        and any(dom in cand_domains for dom in extract_semantic_domains(anchor.goals))
    )
    if cross_disc:
        score += 0.14

    a_tf, b_tf = _effective_pole(anchor, "TF", 2), _effective_pole(candidate, "TF", 2)
    a_ei, b_ei = _effective_pole(anchor, "EI", 0), _effective_pole(candidate, "EI", 0)
    tf_disputed = _is_dim_disputed(anchor, "TF") or _is_dim_disputed(candidate, "TF")
    ei_disputed = _is_dim_disputed(anchor, "EI") or _is_dim_disputed(candidate, "EI")

    if a_tf != "X" and b_tf != "X" and a_tf != b_tf and any(e.kind == "positive" for e in evidence):
        score += 0.01 if tf_disputed else 0.06
    elif a_ei != "X" and b_ei != "X" and a_ei != b_ei and (a_helps_b or b_helps_a):
        score += 0.01 if ei_disputed else 0.05

    internal_score = max(0.05, min(1.0, score))
    status: QualitativeStageStatus = (
        "Strong" if internal_score >= 0.72 else "Solid" if internal_score >= 0.48 else "Emerging"
    )
    band: QualitativeBand = (
        "strong" if status == "Strong" else "moderate" if status == "Solid" else "weak"
    )
    dot_level: Literal[1, 2, 3, 4] = (
        4
        if internal_score >= 0.75
        else 3
        if internal_score >= 0.54
        else 2
        if internal_score >= 0.3
        else 1
    )

    return StageDiagnostics(
        stage="complementaryDynamics",
        label="4. Complementary Dynamics",
        status=status,
        band=band,
        dot_level=dot_level,
        summary=(
            "Distinct strengths, coping balance, or respectful perspective contrasts."
            if any(e.kind == "positive" for e in evidence)
            else "Moderate stylistic contrast with fewer direct strength-to-growth bridges."
        ),
        evidence_count=len(evidence),
        internal_score=internal_score,
        evidence=tuple(evidence[:5]),
    )
