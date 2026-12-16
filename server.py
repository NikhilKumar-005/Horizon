from __future__ import annotations
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import Cookie, Depends, FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy.orm import Session

from compatibility.context_weights import CONTEXT_WEIGHTS
from compatibility.explainer import MatchDiscoveryCard, MatchExplainer
from compatibility.mbti import MBTIEngine, MBTIResult
from compatibility.models import MatchingMode, UnifiedProfile
from compatibility.scorer import CompatibilityEngine, ScoredCandidate
from data.synthetic_profiles import get_synthetic_profiles

from backend.auth import (
    clear_session_cookie,
    create_auth_challenge,
    create_session_cookie,
    get_current_user,
    verify_auth_challenge,
)
from backend.config import (
    DEMO_VERIFICATION_CODE,
    SESSION_COOKIE_NAME,
    get_allowed_domains,
    get_cors_origins,
    is_demo_enabled,
    is_lab_enabled,
)
from backend.db import User, get_db, init_db
from backend.onboarding import (
    apply_onboarding_answer,
    build_learned_summary,
    compute_completion_summary,
    get_next_question,
    is_required_complete,
)
from backend.schemas import (
    CompletionSummary,
    DemoLoginPayload,
    DiscoverRequestPayload,
    DiscoveryRunResponse,
    LearnedItem,
    MeResponse,
    OnboardingAnswerPayload,
    OnboardingStateResponse,
    ProfilePatchPayload,
    ProfileResponse,
    RequestCodePayload,
    SavedMatchItem,
    SaveMatchPayload,
    VerifyCodePayload,
)
from backend.services import (
    build_profile_response,
    apply_profile_patch,
    delete_user_account,
    delete_user_data,
    get_discovery_status,
    get_latest_discovery,
    get_or_create_profile,
    list_saved_matches,
    remove_saved_match,
    run_discovery,
    save_match_for_user,
    save_profile,
    user_to_summary,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(title="HORIZON Platform API", version="2.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Health & Config
# ---------------------------------------------------------------------------

@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "demo_mode": is_demo_enabled(),
        "lab_enabled": is_lab_enabled(),
        "allowed_domains": get_allowed_domains(),
    }


# ---------------------------------------------------------------------------
# Auth Endpoints (Demo Verification Code + Secure httpOnly Cookie Sessions)
# ---------------------------------------------------------------------------

@app.post("/api/auth/request-code")
def auth_request_code(payload: RequestCodePayload, db: Session = Depends(get_db)):
    challenge = create_auth_challenge(db, payload.university_email, payload.display_name)
    return {
        "university_email": challenge.university_email,
        "demo_mode": True,
        "demo_code": DEMO_VERIFICATION_CODE,
        "message": (
            "Demo mode: no real email was sent. Enter the demo verification code "
            f"{DEMO_VERIFICATION_CODE} to continue."
        ),
    }


@app.post("/api/auth/verify")
def auth_verify_code(
    payload: VerifyCodePayload,
    response: Response,
    db: Session = Depends(get_db),
):
    user, is_new = verify_auth_challenge(
        db,
        payload.university_email,
        payload.code,
        display_name=payload.display_name,
    )
    get_or_create_profile(db, user)
    create_session_cookie(db, user, response)
    return {
        "user": user_to_summary(user).model_dump(),
        "is_new_user": is_new,
    }


@app.get("/api/auth/demo-accounts")
def auth_list_demo_accounts(db: Session = Depends(get_db)):
    if not is_demo_enabled():
        raise HTTPException(status_code=404, detail="Not found")
    curated_ids = ["usr_alex", "usr_charlie", "usr_fiona", "usr_liam", "usr_maya", "usr_zoe"]
    users = db.query(User).filter(User.id.in_(curated_ids)).all()
    by_id = {u.id: u for u in users}
    ordered = [by_id[uid] for uid in curated_ids if uid in by_id]
    if not ordered:
        ordered = db.query(User).filter(User.is_demo_account.is_(True)).limit(6).all()
    notes = {
        "usr_alex": "Complete profile · CS, North Campus",
        "usr_charlie": "Complete profile · Acoustic Design",
        "usr_fiona": "Sparse profile · Needs reflection",
        "usr_liam": "Missing MBTI · Literature & Philosophy",
        "usr_maya": "Complete profile · Urban Ecology",
        "usr_zoe": "Complete profile · CS, North Campus",
    }
    return {
        "accounts": [
            {
                "user_id": u.id,
                "display_name": u.display_name,
                "university_email": u.university_email,
                "note": notes.get(u.id, u.department or "Demo student"),
            }
            for u in ordered
        ]
    }


@app.post("/api/auth/demo-login")
def auth_demo_login(
    payload: DemoLoginPayload,
    response: Response,
    db: Session = Depends(get_db),
):
    if not is_demo_enabled():
        raise HTTPException(status_code=404, detail="Not found")
    user = (
        db.query(User)
        .filter(User.id == payload.user_id, User.is_demo_account.is_(True))
        .first()
    )
    if not user:
        raise HTTPException(status_code=404, detail="Demo account not found. Run seed_demo first.")
    get_or_create_profile(db, user)
    create_session_cookie(db, user, response)
    return {"user": user_to_summary(user).model_dump()}


@app.post("/api/auth/logout")
def auth_logout(
    response: Response,
    session_token: Optional[str] = Cookie(default=None, alias=SESSION_COOKIE_NAME),
    db: Session = Depends(get_db),
):
    clear_session_cookie(db, session_token, response)
    return {"ok": True}


# ---------------------------------------------------------------------------
# User Session & Onboarding Endpoints
# ---------------------------------------------------------------------------

@app.get("/api/me", response_model=MeResponse)
def get_me(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile, state = get_or_create_profile(db, user)
    completion = compute_completion_summary(profile, state)
    quota = get_discovery_status(db, user.id)
    return MeResponse(
        user=user_to_summary(user),
        onboarding_complete=is_required_complete(profile, state),
        completion_message=completion["message"],
        active_matching_modes=list(profile.active_matching_modes),
        discovery_status=quota,
    )


@app.get("/api/onboarding/next", response_model=OnboardingStateResponse)
def onboarding_next(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile, state = get_or_create_profile(db, user)
    next_q = get_next_question(profile, state)
    learned = [LearnedItem(**item) for item in build_learned_summary(profile, state)]
    completion = CompletionSummary(**compute_completion_summary(profile, state))
    return OnboardingStateResponse(
        done=next_q is None,
        question=next_q,
        learned_summary=learned,
        completion=completion,
    )


@app.post("/api/onboarding/answer", response_model=OnboardingStateResponse)
def onboarding_answer(
    payload: OnboardingAnswerPayload,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile, state = get_or_create_profile(db, user)
    try:
        updated_profile, updated_state = apply_onboarding_answer(
            payload.question_id,
            payload.answer,
            payload.skip,
            profile,
            state,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    save_profile(db, user, updated_profile, updated_state)
    next_q = get_next_question(updated_profile, updated_state)
    learned = [LearnedItem(**item) for item in build_learned_summary(updated_profile, updated_state)]
    completion = CompletionSummary(**compute_completion_summary(updated_profile, updated_state))
    return OnboardingStateResponse(
        done=next_q is None,
        question=next_q,
        learned_summary=learned,
        completion=completion,
    )


# ---------------------------------------------------------------------------
# Profile, Privacy & Account Deletion Endpoints
# ---------------------------------------------------------------------------

@app.get("/api/profile", response_model=ProfileResponse)
def get_my_profile(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return build_profile_response(db, user)


@app.patch("/api/profile", response_model=ProfileResponse)
def patch_my_profile(
    payload: ProfilePatchPayload,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return apply_profile_patch(db, user, payload)


@app.delete("/api/profile/data", response_model=ProfileResponse)
def delete_my_profile_data(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return delete_user_data(db, user)


@app.delete("/api/account")
def delete_my_account(
    response: Response,
    session_token: Optional[str] = Cookie(default=None, alias=SESSION_COOKIE_NAME),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    clear_session_cookie(db, session_token, response)
    delete_user_account(db, user)
    return {"deleted": True}


# ---------------------------------------------------------------------------
# Discovery & Saved Matches (User-Facing, Zero Numeric Scores or Ranks)
# ---------------------------------------------------------------------------

@app.post("/api/discover", response_model=DiscoveryRunResponse)
def post_discover(
    payload: DiscoverRequestPayload,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return run_discovery(db, user, payload.mode, payload.confirm)


@app.get("/api/discover/latest", response_model=DiscoveryRunResponse)
def get_discover_latest(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return get_latest_discovery(db, user)


@app.get("/api/matches", response_model=List[SavedMatchItem])
def get_saved_matches(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return list_saved_matches(db, user)


@app.post("/api/matches", response_model=SavedMatchItem)
def post_save_match(
    payload: SaveMatchPayload,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return save_match_for_user(db, user, payload.matched_user_id, payload.mode, payload.discovery_run_id)


@app.delete("/api/matches/{matched_user_id}")
def delete_saved_match(
    matched_user_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    remove_saved_match(db, user, matched_user_id)
    return {"removed": True}


# ---------------------------------------------------------------------------
# Developer Lab Routes (Hidden unless HORIZON_LAB=1)
# ---------------------------------------------------------------------------

def require_lab_enabled() -> None:
    if not is_lab_enabled():
        raise HTTPException(status_code=404, detail="Not found")


PROFILES_STORE: Dict[str, UnifiedProfile] = get_synthetic_profiles()
lab_engine = CompatibilityEngine(recommendation_threshold=0.55, min_confidence_threshold=0.40)

STATUS_LABELS = {
    "recommended": "Recommended",
    "preliminary_match": "Preliminary (Sparse)",
    "filtered_constraint": "Filtered (Location/Age)",
    "insufficient_evidence": "Insufficient Evidence",
    "below_threshold": "Below Threshold",
    "not_opted_in": "Not opted in",
}


class EvaluateRequest(BaseModel):
    user_a_id: str
    user_b_id: str
    mode: MatchingMode = "project_collaborator"
    override_a: Optional[Dict[str, Any]] = None
    override_b: Optional[Dict[str, Any]] = None


class MBTIScoreRequest(BaseModel):
    answers: Dict[str, int]
    previous_answers: Optional[Dict[str, int]] = None


@app.get("/api/lab/profiles", dependencies=[Depends(require_lab_enabled)])
def list_profiles():
    res = []
    for _p_id, p in PROFILES_STORE.items():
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


@app.get("/api/lab/profiles/{profile_id}", dependencies=[Depends(require_lab_enabled)])
def get_profile(profile_id: str):
    p = PROFILES_STORE.get(profile_id)
    if not p:
        for prof in PROFILES_STORE.values():
            if prof.profile_id == profile_id:
                return prof
        raise HTTPException(status_code=404, detail="Profile not found")
    return p


@app.get("/api/lab/modes", dependencies=[Depends(require_lab_enabled)])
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
        },
    }


@app.post("/api/lab/evaluate", dependencies=[Depends(require_lab_enabled)])
def evaluate_pair(req: EvaluateRequest):
    if req.override_a:
        user_a = UnifiedProfile(**req.override_a)
    else:
        user_a = PROFILES_STORE.get(req.user_a_id)
        if not user_a:
            for p in PROFILES_STORE.values():
                if p.profile_id == req.user_a_id:
                    user_a = p
                    break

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

    scored: ScoredCandidate = lab_engine.evaluate_and_rank_pair(user_a, user_b, mode=req.mode)
    discovery_card: MatchDiscoveryCard = MatchExplainer.generate_discovery_card(user_a, user_b, scored)
    mode_weights = CONTEXT_WEIGHTS.get(req.mode, CONTEXT_WEIGHTS["friendship"])

    diagnostics = {
        "internal_rank_score": scored.internal_rank_score,
        "compatibility_score": scored.compatibility_score,
        "confidence_score": scored.confidence_score,
        "confidence_tier": scored.confidence_tier,
        "recommendation_status": scored.recommendation_status,
        "status_label": STATUS_LABELS.get(scored.recommendation_status, scored.recommendation_status),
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
        },
    }

    return {
        "discovery_card": discovery_card.model_dump(),
        "diagnostics": diagnostics,
        "user_a_summary": {"name": user_a.name, "mbti": user_a.mbti.type_code if user_a.mbti else None},
        "user_b_summary": {"name": user_b.name, "mbti": user_b.mbti.type_code if user_b.mbti else None},
    }


@app.get("/api/lab/rank/{user_id}", dependencies=[Depends(require_lab_enabled)])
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
    ranked = lab_engine.rank_candidates(user, candidates, mode=mode, top_k=len(candidates))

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
            "status_label": STATUS_LABELS.get(c.recommendation_status, c.recommendation_status),
            "is_recommended": c.is_recommended,
            "filter_reason": c.filter_reason,
            "shared_ground_count": len(c.evaluation.similarity.evidence) + len(c.evaluation.alignment.evidence),
        })
    return out


@app.get("/api/lab/top/{user_id}", dependencies=[Depends(require_lab_enabled)])
def get_top_matches(user_id: str, mode: MatchingMode = "project_collaborator"):
    user = PROFILES_STORE.get(user_id)
    if not user:
        for p in PROFILES_STORE.values():
            if p.profile_id == user_id:
                user = p
                break
    if not user:
        raise HTTPException(status_code=404, detail="User profile not found")

    candidates = [p for p in PROFILES_STORE.values() if p.profile_id != user.profile_id]
    ranked = lab_engine.rank_candidates(user, candidates, mode=mode, top_k=len(candidates))
    qualifying = [
        c for c in ranked
        if c.recommendation_status in ("recommended", "preliminary_match")
    ][:3]

    top_cards = []
    for c in qualifying:
        target = next(p for p in candidates if p.profile_id == c.profile_b_id)
        discovery_card: MatchDiscoveryCard = MatchExplainer.generate_discovery_card(user, target, c)
        top_cards.append({
            "profile_id": target.profile_id,
            "recommendation_status": c.recommendation_status,
            "confidence_tier": c.confidence_tier,
            "discovery_card": discovery_card.model_dump(),
        })
    return top_cards


@app.get("/api/lab/mbti/questions", dependencies=[Depends(require_lab_enabled)])
def get_mbti_questions():
    return MBTIEngine.get_questions()


@app.post("/api/lab/mbti/score", dependencies=[Depends(require_lab_enabled)])
def score_mbti(req: MBTIScoreRequest):
    prev_result = None
    if req.previous_answers:
        prev_result = MBTIResult(answers=req.previous_answers, type_code="????")
    return MBTIEngine.score_assessment(req.answers, previous_result=prev_result)


static_dir = Path(__file__).parent / "static"
app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")


@app.get("/lab", dependencies=[Depends(require_lab_enabled)])
def serve_lab_index():
    return FileResponse(static_dir / "index.html")
