from typing import Literal

from schemas.matching import (
    ConversationStarterItem,
    EvidenceItem,
    EvidenceSourceRef,
    MatchArchetype,
    MatchExplanationCard,
    StageDiagnostics,
)
from schemas.student import StudentProfile

_HEADLINE_MAP: dict[MatchArchetype, str] = {
    "shared_ground": "Familiar footing, unhurried depth",
    "complementary": "Different edges that balance cleanly",
    "practical": "Ready cadence for real work together",
}


def pick_lead_archetype(stages: tuple[StageDiagnostics, ...]) -> MatchArchetype:
    def _score(name: str) -> float:
        found = next((s for s in stages if s.stage == name), None)
        return found.internal_score if found is not None else 0.0

    sg = _score("sharedGround")
    pa = _score("philosophicalAlignment")
    cd = _score("complementaryDynamics")
    pf = _score("practicalFit")

    shared_driver = sg * 0.65 + pa * 0.35
    if cd >= shared_driver and cd >= pf:
        return "complementary"
    if pf > shared_driver and pf > cd:
        return "practical"
    return "shared_ground"


def _build_conversation_starters(
    anchor: StudentProfile,
    candidate: StudentProfile,
    shared: tuple[EvidenceItem, ...],
    aligned: tuple[EvidenceItem, ...],
    comp: tuple[EvidenceItem, ...],
) -> tuple[ConversationStarterItem, ...]:
    starters: list[ConversationStarterItem] = []

    if shared:
        topic = (
            candidate.interests[0]
            if candidate.interests
            else shared[0].from_answers.candidate_quote
        )
        starters.append(
            ConversationStarterItem(
                id=f"cs-sg-{anchor.id}-{candidate.id}",
                prompt=(
                    f"What pulled you into {topic.lower()} in the first place — "
                    "was there a single moment or book?"
                ),
                from_answers=shared[0].from_answers,
            )
        )

    if aligned:
        starters.append(
            ConversationStarterItem(
                id=f"cs-pa-{anchor.id}-{candidate.id}",
                prompt=(
                    f'You both care about "{aligned[0].from_answers.candidate_quote}" — '
                    "what's an experience that tested that principle?"
                ),
                from_answers=aligned[0].from_answers,
            )
        )

    if comp:
        starters.append(
            ConversationStarterItem(
                id=f"cs-cd-{anchor.id}-{candidate.id}",
                prompt=(
                    "How do you usually balance planning ahead versus leaving room for "
                    "unplanned experiments this semester?"
                ),
                from_answers=comp[0].from_answers,
            )
        )

    if not starters:
        starters.append(
            ConversationStarterItem(
                id=f"cs-life-{anchor.id}-{candidate.id}",
                prompt=(
                    f"What's something in {candidate.program} right now that feels "
                    "unexpectedly meaningful to you?"
                ),
                from_answers=EvidenceSourceRef(
                    anchor_field="Program",
                    anchor_quote=anchor.program,
                    candidate_field="Life context",
                    candidate_quote=candidate.life_story,
                ),
            )
        )

    return tuple(starters[:3])


def build_match_explanation_card(
    anchor: StudentProfile,
    candidate: StudentProfile,
    stages: tuple[StageDiagnostics, ...],
    forced_archetype: MatchArchetype | None = None,
) -> MatchExplanationCard:
    all_evidence = [ev for stage in stages for ev in stage.evidence]

    shared_ground = tuple(e for e in all_evidence if e.section == "sharedGround")
    aligned_perspectives = tuple(e for e in all_evidence if e.section == "alignedPerspectives")
    complementary_dynamics = tuple(
        e for e in all_evidence if e.section == "complementaryDynamics"
    )
    practical_readiness = tuple(e for e in all_evidence if e.section == "practicalReadiness")
    differences_to_notice = tuple(e for e in all_evidence if e.section == "differences")

    lead_archetype = forced_archetype or pick_lead_archetype(stages)
    conf_stage = next((s for s in stages if s.stage == "confidence"), None)
    evidence_tier: Literal["Emerging", "Solid", "Strong"] = (
        "Strong"
        if conf_stage and conf_stage.status == "Strong"
        else "Solid"
        if conf_stage and conf_stage.status == "Solid"
        else "Emerging"
    )

    comp_claim = (
        complementary_dynamics[0].claim
        if lead_archetype == "complementary" and complementary_dynamics
        else None
    )
    prac_claim = (
        practical_readiness[1].claim
        if lead_archetype == "practical" and len(practical_readiness) > 1
        else None
    )
    primary_claim = (
        comp_claim
        or prac_claim
        or (shared_ground[0].claim if shared_ground else None)
        or (aligned_perspectives[0].claim if aligned_perspectives else None)
        or (practical_readiness[0].claim if practical_readiness else None)
        or "Meaningful convergence across your reflections without relying on surface hype."
    )

    starters = _build_conversation_starters(
        anchor,
        candidate,
        shared_ground,
        aligned_perspectives,
        complementary_dynamics,
    )

    return MatchExplanationCard(
        headline=_HEADLINE_MAP[lead_archetype],
        why_might_connect=primary_claim,
        lead_archetype=lead_archetype,
        evidence_tier_label=evidence_tier,
        shared_ground=shared_ground,
        aligned_perspectives=aligned_perspectives,
        complementary_dynamics=complementary_dynamics,
        differences_to_notice=differences_to_notice,
        practical_readiness=practical_readiness,
        conversation_starters=starters,
    )
