from typing import Literal

from schemas.matching import (
    EvidenceItem,
    EvidenceSourceRef,
    QualitativeStageStatus,
    StageDiagnostics,
)
from schemas.signals import QualitativeBand
from schemas.student import StudentProfile

from engine.signals.similarity_provider import DEFAULT_RULE_PROVIDER, SimilarityProvider
from engine.stages.text_helpers import extract_semantic_domains, tokenize_stage_concepts


def evaluate_shared_ground(
    anchor: StudentProfile,
    candidate: StudentProfile,
    similarity_provider: SimilarityProvider = DEFAULT_RULE_PROVIDER,
) -> StageDiagnostics:
    evidence: list[EvidenceItem] = []
    matches = 0.0

    for a_int in anchor.interests:
        a_tokens = set(tokenize_stage_concepts(a_int))
        a_domains = extract_semantic_domains([a_int])

        best_cand: str | None = None
        best_score = 0.0

        for b_int in candidate.interests:
            b_tokens = tokenize_stage_concepts(b_int)
            b_domains = extract_semantic_domains([b_int])

            direct_overlap = sum(1 for tok in b_tokens if tok in a_tokens)
            domain_overlap = sum(1 for dom in b_domains if dom in a_domains)
            pair_strength = direct_overlap * 1.4 + domain_overlap * 0.95

            if (
                pair_strength == 0
                and similarity_provider.provider_id != "rule-lexical-v1"
                and similarity_provider.compare_texts(a_int, b_int).band == "strong"
            ):
                pair_strength = 1.1

            if pair_strength > best_score and (
                direct_overlap >= 1 or domain_overlap >= 1 or pair_strength >= 1.0
            ):
                best_score = pair_strength
                best_cand = b_int

        if best_cand is not None and best_score >= 0.9:
            matches += min(best_score, 2.2)
            evidence.append(
                EvidenceItem(
                    id=f"sg-{anchor.id}-{candidate.id}-{len(evidence)}",
                    stage="sharedGround",
                    section="sharedGround",
                    claim_type="interest-overlap",
                    kind="positive",
                    band="strong" if best_score >= 1.4 else "moderate",
                    claim=(
                        f"Overlapping curiosity around {a_int.lower()} "
                        f"and {best_cand.lower()}."
                    ),
                    from_answers=EvidenceSourceRef(
                        anchor_field="Interests",
                        anchor_quote=a_int,
                        candidate_field="Interests",
                        candidate_quote=best_cand,
                    ),
                )
            )

    a_goal_domains = extract_semantic_domains(anchor.goals)
    b_goal_domains = extract_semantic_domains(candidate.goals)
    shared_goal = next((dom for dom in a_goal_domains if dom in b_goal_domains), None)
    if shared_goal is not None and anchor.goals and candidate.goals and len(evidence) < 3:
        matches += 1.05
        evidence.append(
            EvidenceItem(
                id=f"sg-goal-{anchor.id}-{candidate.id}",
                stage="sharedGround",
                section="sharedGround",
                claim_type="goal-direction-overlap",
                kind="positive",
                band="moderate",
                claim=(
                    "Moving in a similar intellectual direction this year "
                    "across independent goals."
                ),
                from_answers=EvidenceSourceRef(
                    anchor_field="Goals",
                    anchor_quote=anchor.goals[0],
                    candidate_field="Goals",
                    candidate_quote=candidate.goals[0],
                ),
            )
        )

    internal_score = min(1.0, matches / 3.8)
    status: QualitativeStageStatus = (
        "Strong" if internal_score >= 0.72 else "Solid" if internal_score >= 0.36 else "Emerging"
    )
    band: QualitativeBand = (
        "strong" if status == "Strong" else "moderate" if status == "Solid" else "weak"
    )
    dot_level: Literal[1, 2, 3, 4] = (
        4
        if internal_score >= 0.75
        else 3
        if internal_score >= 0.48
        else 2
        if internal_score >= 0.22
        else 1
    )

    return StageDiagnostics(
        stage="sharedGround",
        label="2. Shared Ground",
        status=status,
        band=band,
        dot_level=dot_level,
        summary=(
            f"Found {len(evidence)} grounded overlap(s) without letting hobbies overpower values."
            if evidence
            else "Few overlapping hobbies on paper — deeper compatibility rests on values "
            "and complementarity."
        ),
        evidence_count=len(evidence),
        internal_score=internal_score,
        evidence=tuple(evidence[:3]),
    )
