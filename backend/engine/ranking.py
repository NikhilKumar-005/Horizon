from schemas.matching import (
    DiscoveryEvaluationResult,
    MatchArchetype,
    RankedMatchResult,
    StageDiagnostics,
)
from schemas.student import LookingForMode, StudentProfile

from engine.confidence import assess_anchor_confidence, evaluate_pair_confidence
from engine.explain import build_match_explanation_card
from engine.signals.seed_cache import get_cached_seed_signals
from engine.signals.similarity_provider import DEFAULT_RULE_PROVIDER, SimilarityProvider
from engine.stages.complementary_dynamics import evaluate_complementary_dynamics
from engine.stages.constraints import evaluate_constraints
from engine.stages.philosophical_alignment import evaluate_philosophical_alignment
from engine.stages.practical_fit import evaluate_practical_fit
from engine.stages.shared_ground import evaluate_shared_ground


def _compute_composite(
    stages: tuple[StageDiagnostics, ...],
    requested_mode: LookingForMode | str = "all",
) -> float:
    scores = {s.stage: s.internal_score for s in stages}
    sg = scores.get("sharedGround", 0.0)
    pa = scores.get("philosophicalAlignment", 0.0)
    cd = scores.get("complementaryDynamics", 0.0)
    pf = scores.get("practicalFit", 0.0)

    if requested_mode == "project":
        return sg * 0.14 + pa * 0.28 + cd * 0.36 + pf * 0.22
    if requested_mode == "study":
        return sg * 0.22 + pa * 0.26 + cd * 0.2 + pf * 0.32
    if requested_mode == "conversation":
        return sg * 0.26 + pa * 0.36 + cd * 0.24 + pf * 0.14
    return sg * 0.22 + pa * 0.28 + cd * 0.3 + pf * 0.2


def _select_diverse_top_three(
    anchor: StudentProfile, candidates: list[RankedMatchResult]
) -> list[RankedMatchResult]:
    if len(candidates) <= 3:
        return candidates

    chosen: list[RankedMatchResult] = []
    used_ids: set[str] = set()

    def _archetype_key(item: RankedMatchResult, arch: MatchArchetype) -> float:
        if arch == "shared_ground":
            return (
                item.stages[1].internal_score * 0.65 + item.stages[2].internal_score * 0.35
            ) * 0.5 + item.internal_rank_composite * 0.5
        if arch == "complementary":
            return item.stages[3].internal_score * 0.55 + item.internal_rank_composite * 0.45
        return item.stages[4].internal_score * 0.55 + item.internal_rank_composite * 0.45

    top_overall = candidates[0]
    chosen.append(top_overall)
    used_ids.add(top_overall.candidate.id)

    archetypes: tuple[MatchArchetype, ...] = ("shared_ground", "complementary", "practical")
    missing_archs = [arch for arch in archetypes if arch != top_overall.card.lead_archetype]

    for arch in missing_archs:
        if len(chosen) >= 3:
            break
        remaining = [c for c in candidates if c.candidate.id not in used_ids]
        remaining.sort(
            key=lambda item: (-_archetype_key(item, arch), item.candidate.id)
        )
        pick = remaining[0] if remaining else None
        if (
            pick is not None
            and pick.internal_rank_composite >= top_overall.internal_rank_composite * 0.72
        ):
            chosen.append(
                pick.model_copy(
                    update={
                        "card": build_match_explanation_card(
                            anchor, pick.candidate, pick.stages, forced_archetype=arch
                        )
                    }
                )
            )
            used_ids.add(pick.candidate.id)

    for fallback in candidates:
        if len(chosen) >= 3:
            break
        if fallback.candidate.id not in used_ids:
            chosen.append(fallback)
            used_ids.add(fallback.candidate.id)

    return chosen


def _score_pool(
    anchor: StudentProfile,
    pool: tuple[StudentProfile, ...] | list[StudentProfile],
    requested_mode: LookingForMode | str,
    similarity_provider: SimilarityProvider,
) -> list[RankedMatchResult]:
    anchor_signals = get_cached_seed_signals(anchor)
    scored: list[RankedMatchResult] = []

    for candidate in pool:
        c_res = evaluate_constraints(anchor, candidate, requested_mode)
        if not c_res.passed:
            continue

        cand_signals = get_cached_seed_signals(candidate)
        sg = evaluate_shared_ground(anchor, candidate, similarity_provider=similarity_provider)
        pa = evaluate_philosophical_alignment(
            anchor,
            candidate,
            similarity_provider=similarity_provider,
            anchor_signals=anchor_signals,
            candidate_signals=cand_signals,
        )
        cd = evaluate_complementary_dynamics(
            anchor, candidate, anchor_signals=anchor_signals, candidate_signals=cand_signals
        )
        pf = evaluate_practical_fit(anchor, candidate, c_res.shared_modes)

        evidence_count = (
            len(sg.evidence) + len(pa.evidence) + len(cd.evidence) + len(pf.evidence)
        )
        conf = evaluate_pair_confidence(anchor, candidate, evidence_count)

        stages: tuple[StageDiagnostics, ...] = (c_res.stage, sg, pa, cd, pf, conf)
        composite = _compute_composite(stages, requested_mode)
        card = build_match_explanation_card(anchor, candidate, stages)
        scored.append(
            RankedMatchResult(
                candidate=candidate,
                card=card,
                stages=stages,
                internal_rank_composite=composite,
            )
        )

    scored.sort(key=lambda item: (-round(item.internal_rank_composite, 6), item.candidate.id))
    return scored


def evaluate_discovery_matches(
    anchor: StudentProfile,
    pool: tuple[StudentProfile, ...] | list[StudentProfile],
    requested_mode: LookingForMode | str = "all",
    similarity_provider: SimilarityProvider = DEFAULT_RULE_PROVIDER,
) -> DiscoveryEvaluationResult:
    user_confidence = assess_anchor_confidence(anchor)

    if user_confidence.insufficient_evidence:
        return DiscoveryEvaluationResult(
            insufficient_evidence=True,
            user_confidence_tier=user_confidence.tier,
            missing_prompts=user_confidence.missing_prompts,
            gentle_notice=(
                "We need to know you a little better before recommending thoughtful matches. "
                "Answer a few more reflections so every connection rests on real evidence."
            ),
            matches=(),
            evaluated_count=0,
        )

    scored = _score_pool(anchor, pool, requested_mode, similarity_provider)
    top3 = tuple(_select_diverse_top_three(anchor, scored))

    return DiscoveryEvaluationResult(
        insufficient_evidence=False,
        user_confidence_tier=user_confidence.tier,
        missing_prompts=user_confidence.missing_prompts,
        matches=top3,
        evaluated_count=len(scored),
    )


def rank_all_candidates(
    anchor: StudentProfile,
    pool: tuple[StudentProfile, ...] | list[StudentProfile],
    requested_mode: LookingForMode | str = "all",
    similarity_provider: SimilarityProvider = DEFAULT_RULE_PROVIDER,
) -> tuple[RankedMatchResult, ...]:
    if assess_anchor_confidence(anchor).insufficient_evidence:
        return ()
    return tuple(_score_pool(anchor, pool, requested_mode, similarity_provider))
