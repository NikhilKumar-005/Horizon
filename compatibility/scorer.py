from __future__ import annotations
from typing import Optional, List, Dict, Literal
from pydantic import BaseModel, Field
from .models import UnifiedProfile, MatchingMode
from .context_weights import CONTEXT_WEIGHTS
from .dimensions import DimensionResult, PairEvaluation, evaluate_pair
from .constants import HIGH_CONFIDENCE_THRESHOLD, MODERATE_CONFIDENCE_THRESHOLD


ConfidenceTier = Literal["high", "moderate", "preliminary"]


class ScoredCandidate(BaseModel):
    profile_a_id: str
    profile_b_id: str
    target_name: str
    matching_mode: MatchingMode

    # Strict separation of compatibility from confidence
    compatibility_score: float = Field(ge=0.0, le=1.0)  # On observed dimensions only
    confidence_score: float = Field(ge=0.0, le=1.0)     # Data coverage and depth
    confidence_tier: ConfidenceTier
    internal_rank_score: float = Field(ge=0.0, le=1.0)  # Used for internal candidate sorting

    evaluation: PairEvaluation
    evaluated_dimensions: List[str] = Field(default_factory=list)
    unknowns: List[str] = Field(default_factory=list)

    is_recommended: bool
    recommendation_status: Literal[
        "recommended",
        "preliminary_match",
        "filtered_constraint",
        "insufficient_evidence",
        "below_threshold",
        "not_opted_in",
    ]
    filter_reason: Optional[str] = None


class CompatibilityEngine:
    """
    HORIZON Compatibility Engine V1.1.
    Evaluates pairs, renormalizes weights over observed dimensions,
    separates compatibility evidence from confidence, and supports context modes.
    """

    def __init__(
        self,
        recommendation_threshold: float = 0.55,
        min_confidence_threshold: float = 0.40,
    ):
        self.recommendation_threshold = recommendation_threshold
        self.min_confidence_threshold = min_confidence_threshold

    def evaluate_and_rank_pair(
        self,
        a: UnifiedProfile,
        b: UnifiedProfile,
        mode: MatchingMode = "friendship"
    ) -> ScoredCandidate:
        # 0. Matching mode opt-in eligibility check (before scoring)
        missing_opt_in = [p.name for p in (a, b) if mode not in p.active_matching_modes]
        if missing_opt_in:
            if len(missing_opt_in) == 1:
                reason = f"{missing_opt_in[0]} has not opted into {mode}"
            else:
                reason = f"{missing_opt_in[0]} and {missing_opt_in[1]} have not opted into {mode}"
            empty_dim = DimensionResult(is_evaluated=False, score=None)
            empty_eval = PairEvaluation(
                similarity=empty_dim,
                alignment=empty_dim,
                complementarity=empty_dim,
                practical_fit=empty_dim,
                evidence_confidence=DimensionResult(
                    is_evaluated=False,
                    score=0.0,
                    evidence=[reason],
                ),
                hard_constraints_passed=True,
                evaluated_dimensions_count=0,
                all_unknowns=[],
            )
            return ScoredCandidate(
                profile_a_id=a.profile_id,
                profile_b_id=b.profile_id,
                target_name=b.name,
                matching_mode=mode,
                compatibility_score=0.0,
                confidence_score=0.0,
                confidence_tier="preliminary",
                internal_rank_score=0.0,
                evaluation=empty_eval,
                evaluated_dimensions=[],
                unknowns=[],
                is_recommended=False,
                recommendation_status="not_opted_in",
                filter_reason=reason,
            )

        eval_result = evaluate_pair(a, b, mode=mode)

        # 1. Hard constraint check
        if not eval_result.hard_constraints_passed:
            return ScoredCandidate(
                profile_a_id=a.profile_id,
                profile_b_id=b.profile_id,
                target_name=b.name,
                matching_mode=mode,
                compatibility_score=0.0,
                confidence_score=eval_result.evidence_confidence.score or 0.0,
                confidence_tier="preliminary",
                internal_rank_score=0.0,
                evaluation=eval_result,
                evaluated_dimensions=[],
                unknowns=eval_result.all_unknowns,
                is_recommended=False,
                recommendation_status="filtered_constraint",
                filter_reason="; ".join(eval_result.hard_constraint_violations),
            )

        weights_config = CONTEXT_WEIGHTS.get(mode, CONTEXT_WEIGHTS["friendship"])

        # 2. Check which dimensions are evaluated
        dim_map = {
            "similarity": eval_result.similarity,
            "alignment": eval_result.alignment,
            "complementarity": eval_result.complementarity,
            "practical_fit": eval_result.practical_fit,
        }

        active_dims = {
            k: dim_map[k].score
            for k in weights_config
            if dim_map[k].is_evaluated and dim_map[k].score is not None
        }

        conf_score = eval_result.evidence_confidence.score or 0.0
        if conf_score >= HIGH_CONFIDENCE_THRESHOLD:
            conf_tier = "high"
        elif conf_score >= MODERATE_CONFIDENCE_THRESHOLD:
            conf_tier = "moderate"
        else:
            conf_tier = "preliminary"

        # 3. Handle zero evaluated dimensions
        if not active_dims:
            return ScoredCandidate(
                profile_a_id=a.profile_id,
                profile_b_id=b.profile_id,
                target_name=b.name,
                matching_mode=mode,
                compatibility_score=0.50,  # Neutral baseline
                confidence_score=conf_score,
                confidence_tier=conf_tier,
                internal_rank_score=0.25,
                evaluation=eval_result,
                evaluated_dimensions=[],
                unknowns=eval_result.all_unknowns,
                is_recommended=False,
                recommendation_status="insufficient_evidence",
                filter_reason="No overlapping observable dimensions completed.",
            )

        # 4. Renormalize weights over active dimensions only
        active_weight_sum = sum(weights_config[k] for k in active_dims)
        weighted_score = sum(
            (weights_config[k] / active_weight_sum) * active_dims[k]
            for k in active_dims
        )
        compatibility_score = round(min(1.0, max(0.0, weighted_score)), 4)

        # 5. Internal ranking metric
        # Combines compatibility on observed evidence with a gentle confidence factor
        # without artificially crushing the compatibility score itself!
        internal_rank_score = round(
            0.75 * compatibility_score + 0.25 * (compatibility_score * conf_score),
            4
        )

        # 6. Recommendation determination
        if compatibility_score >= self.recommendation_threshold:
            if conf_score >= self.min_confidence_threshold:
                is_rec = True
                status = "recommended"
                reason = None
            else:
                is_rec = True  # Keep available as preliminary match
                status = "preliminary_match"
                reason = "Compatible on observed signals, but significant profile sections remain private."
        else:
            is_rec = False
            status = "below_threshold"
            reason = "Observed dimensions fall below the internal exploratory threshold."

        return ScoredCandidate(
            profile_a_id=a.profile_id,
            profile_b_id=b.profile_id,
            target_name=b.name,
            matching_mode=mode,
            compatibility_score=compatibility_score,
            confidence_score=conf_score,
            confidence_tier=conf_tier,
            internal_rank_score=internal_rank_score,
            evaluation=eval_result,
            evaluated_dimensions=list(active_dims.keys()),
            unknowns=eval_result.all_unknowns,
            is_recommended=is_rec,
            recommendation_status=status,
            filter_reason=reason,
        )

    def rank_candidates(
        self,
        user: UnifiedProfile,
        candidates: List[UnifiedProfile],
        mode: MatchingMode = "friendship",
        top_k: int = 10,
    ) -> List[ScoredCandidate]:
        results = []
        for candidate in candidates:
            if candidate.profile_id == user.profile_id:
                continue
            scored = self.evaluate_and_rank_pair(user, candidate, mode=mode)
            results.append(scored)

        # Sort descending by internal_rank_score
        results.sort(key=lambda x: x.internal_rank_score, reverse=True)
        return results[:top_k]
