from __future__ import annotations
from typing import Dict, List, Optional, Any
from fastapi import FastAPI, HTTPException, Query
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from pathlib import Path

from compatibility.models import UnifiedProfile, MatchingMode
from compatibility.scorer import CompatibilityEngine, ScoredCandidate
from compatibility.explainer import MatchExplainer, MatchDiscoveryCard
from compatibility.context_weights import CONTEXT_WEIGHTS
from compatibility.mbti import MBTIEngine, MBTIQuestion, MBTIResult
from data.synthetic_profiles import get_synthetic_profiles

app = FastAPI(title="HORIZON Compatibility Engine Lab", version="1.1")

# In-memory store initialized with benchmark profiles
PROFILES_STORE: Dict[str, UnifiedProfile] = get_synthetic_profiles()
engine = CompatibilityEngine(recommendation_threshold=0.55, min_confidence_threshold=0.40)


class EvaluateRequest(BaseModel):
    user_a_id: str
    user_b_id: str
    mode: MatchingMode = "project_collaborator"
    override_a: Optional[Dict[str, Any]] = None
    override_b: Optional[Dict[str, Any]] = None


class MBTIScoreRequest(BaseModel):
    answers: Dict[str, int]
    previous_answers: Optional[Dict[str, int]] = None


@app.get("/api/profiles")
def list_profiles():
    res = []
    for p_id, p in PROFILES_STORE.items():
        res.append({
            "profile_id": p.profile_id,
            "name": p.name,
            "bio_headline": p.bio_headline,
            "active_matching_modes": p.active_matching_modes,
            "city": p.hard_constraints.city,
            "campus": p.hard_constraints.campus,
            "age": p.hard_constraints.age,
            "mbti_type": p.mbti.type_code if p.mbti else None,
            "interest_count": len(p.interests),
            "values_count": len(p.values_and_philosophy),
            "has_coping": p.coping_and_regulation is not None,
            "has_goals": len(p.goals) > 0,
        })
    return res


@app.get("/api/profiles/{profile_id}")
def get_profile(profile_id: str):
    p = PROFILES_STORE.get(profile_id)
    if not p:
        # Search by usr_id
        for prof in PROFILES_STORE.values():
            if prof.profile_id == profile_id:
                return prof
        raise HTTPException(status_code=404, detail="Profile not found")
    return p


@app.get("/api/modes")
def get_modes():
    return {
        "modes": list(CONTEXT_WEIGHTS.keys()),
        "weights": CONTEXT_WEIGHTS,
        "descriptions": {
            "friendship": "Emphasizes value alignment, communication harmony, and shared interests.",
            "project_collaborator": "Prioritizes skill complementarity, structured problem-solving, and availability.",
            "study_partner": "Focuses on schedule overlap, academic domain harmony, and study tempo.",
            "creative_partner": "Balances philosophical resonance with aesthetic and artistic skill synergy.",
            "professional_networking": "Centers on trajectory alignment, mentorship needs, and ethical worldview.",
        }
    }


@app.post("/api/evaluate")
def evaluate_pair(req: EvaluateRequest):
    # Resolve user A
    if req.override_a:
        user_a = UnifiedProfile(**req.override_a)
    else:
        user_a = PROFILES_STORE.get(req.user_a_id)
        if not user_a:
            for p in PROFILES_STORE.values():
                if p.profile_id == req.user_a_id:
                    user_a = p
                    break

    # Resolve user B
    if req.override_b:
        user_b = UnifiedProfile(**req.override_b)
    else:
        user_b = PROFILES_STORE.get(req.user_b_id)
        if not user_b:
            for p in PROFILES_STORE.values():
                if p.profile_id == req.user_b_id:
                    user_b = p
                    break

    if not user_a or not user_b:
        raise HTTPException(status_code=400, detail="One or both profiles could not be resolved")

    scored: ScoredCandidate = engine.evaluate_and_rank_pair(user_a, user_b, mode=req.mode)
    discovery_card: MatchDiscoveryCard = MatchExplainer.generate_discovery_card(user_a, user_b, scored)

    # Active weights in this mode
    mode_weights = CONTEXT_WEIGHTS.get(req.mode, CONTEXT_WEIGHTS["friendship"])

    # Format internal diagnostics for the tester/researcher
    diagnostics = {
        "internal_rank_score": scored.internal_rank_score,
        "compatibility_score": scored.compatibility_score,
        "confidence_score": scored.confidence_score,
        "confidence_tier": scored.confidence_tier,
        "recommendation_status": scored.recommendation_status,
        "is_recommended": scored.is_recommended,
        "filter_reason": scored.filter_reason,
        "hard_constraints_passed": scored.evaluation.hard_constraints_passed,
        "hard_constraint_violations": scored.evaluation.hard_constraint_violations,
        "evaluated_dimensions": scored.evaluated_dimensions,
        "unknowns": scored.unknowns,
        "dimension_breakdown": {
            "similarity": {
                "score": scored.evaluation.similarity.score,
                "is_evaluated": scored.evaluation.similarity.is_evaluated,
                "weight": mode_weights.get("similarity", 0.0),
                "details": scored.evaluation.similarity.details,
            },
            "alignment": {
                "score": scored.evaluation.alignment.score,
                "is_evaluated": scored.evaluation.alignment.is_evaluated,
                "weight": mode_weights.get("alignment", 0.0),
                "details": scored.evaluation.alignment.details,
            },
            "complementarity": {
                "score": scored.evaluation.complementarity.score,
                "is_evaluated": scored.evaluation.complementarity.is_evaluated,
                "weight": mode_weights.get("complementarity", 0.0),
                "details": scored.evaluation.complementarity.details,
            },
            "practical_fit": {
                "score": scored.evaluation.practical_fit.score,
                "is_evaluated": scored.evaluation.practical_fit.is_evaluated,
                "weight": mode_weights.get("practical_fit", 0.0),
                "details": scored.evaluation.practical_fit.details,
            },
        }
    }

    return {
        "discovery_card": discovery_card.model_dump(),
        "diagnostics": diagnostics,
        "user_a_summary": {"name": user_a.name, "mbti": user_a.mbti.type_code if user_a.mbti else None},
        "user_b_summary": {"name": user_b.name, "mbti": user_b.mbti.type_code if user_b.mbti else None},
    }


@app.get("/api/rank/{user_id}")
def rank_candidates_for_user(user_id: str, mode: MatchingMode = "project_collaborator"):
    user = PROFILES_STORE.get(user_id)
    if not user:
        for p in PROFILES_STORE.values():
            if p.profile_id == user_id:
                user = p
                break
    if not user:
        raise HTTPException(status_code=404, detail="User profile not found")

    candidates = [p for p in PROFILES_STORE.values() if p.profile_id != user.profile_id]
    ranked = engine.rank_candidates(user, candidates, mode=mode, top_k=len(candidates))

    out = []
    for c in ranked:
        target = next(p for p in candidates if p.profile_id == c.profile_b_id)
        out.append({
            "profile_id": target.profile_id,
            "name": target.name,
            "headline": target.bio_headline,
            "mbti": target.mbti.type_code if target.mbti else None,
            "compatibility_score": c.compatibility_score,
            "confidence_score": c.confidence_score,
            "confidence_tier": c.confidence_tier,
            "internal_rank_score": c.internal_rank_score,
            "recommendation_status": c.recommendation_status,
            "is_recommended": c.is_recommended,
            "filter_reason": c.filter_reason,
            "shared_ground_count": len(c.evaluation.similarity.evidence) + len(c.evaluation.alignment.evidence),
        })
    return out


@app.get("/api/mbti/questions")
def get_mbti_questions():
    return MBTIEngine.get_questions()


@app.post("/api/mbti/score")
def score_mbti(req: MBTIScoreRequest):
    prev_result = None
    if req.previous_answers:
        prev_result = MBTIResult(answers=req.previous_answers, type_code="????")
    return MBTIEngine.score_assessment(req.answers, previous_result=prev_result)


# Mount static files
static_dir = Path(__file__).parent / "static"
app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")


@app.get("/")
def serve_index():
    return FileResponse(static_dir / "index.html")
