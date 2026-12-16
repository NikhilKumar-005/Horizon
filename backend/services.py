from __future__ import annotations
import json
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Set, Tuple
from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from compatibility.explainer import MatchExplainer
from compatibility.models import (
    AvailabilityProfile,
    CommunicationProfile,
    ConflictStyle,
    CopingProfile,
    GoalSignal,
    HardConstraints,
    InterestSignal,
    LifeLessonSignal,
    MatchingMode,
    StressResponse,
    SupportPreference,
    UnifiedProfile,
    ValueSignal,
)
from compatibility.scorer import CompatibilityEngine

from .config import DEFAULT_CITY, DEFAULT_UNIVERSITY, MAX_DISCOVERIES
from .db import DiscoveryRun, PrivacySetting, ProfileRecord, SavedMatch, User, AuthChallenge, utcnow
from .onboarding import (
    build_learned_summary,
    compute_completion_summary,
    default_assessment_state,
)
from .schemas import (
    CompletionSummary,
    DiscoveryQuotaStatus,
    DiscoveryRunResponse,
    ProfilePatchPayload,
    ProfileResponse,
    QualitativeMBTISummary,
    SavedMatchItem,
    SectionPrivacyConfig,
    UserFacingMatchCard,
    UserSummary,
)

PRIVACY_SECTIONS: Tuple[str, ...] = (
    "interests",
    "values_and_philosophy",
    "coping_and_regulation",
    "communication",
    "goals",
    "availability",
    "mbti",
    "life_lessons",
)

HOW_MUCH_WE_KNOW_COPY = {
    "high": "Based on rich shared reflection from both of you.",
    "moderate": "Based on partial reflection so far; a real conversation will tell you much more.",
    "preliminary": "Based on limited information so far, because several sections were kept private.",
}

engine = CompatibilityEngine(recommendation_threshold=0.55, min_confidence_threshold=0.40)


def _ensure_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def add_one_year(dt: datetime) -> datetime:
    dt_utc = _ensure_utc(dt)
    try:
        return dt_utc.replace(year=dt_utc.year + 1)
    except ValueError:
        # Handle Feb 29 -> Feb 28 on non-leap years
        return dt_utc.replace(year=dt_utc.year + 1, day=28)


def user_to_summary(user: User) -> UserSummary:
    return UserSummary(
        id=user.id,
        university_email=user.university_email,
        display_name=user.display_name,
        university=user.university,
        campus=user.campus,
        department=user.department,
    )


def ensure_privacy_settings(db: Session, user_id: str) -> Dict[str, SectionPrivacyConfig]:
    rows = db.query(PrivacySetting).filter(PrivacySetting.user_id == user_id).all()
    by_name = {r.section_name: r for r in rows}
    created = False
    for sec in PRIVACY_SECTIONS:
        if sec not in by_name:
            row = PrivacySetting(
                user_id=user_id,
                section_name=sec,
                use_for_matching=True,
                show_on_match_cards=True,
            )
            db.add(row)
            by_name[sec] = row
            created = True
    if created:
        db.commit()
    return {
        sec: SectionPrivacyConfig(
            use_for_matching=by_name[sec].use_for_matching,
            show_on_match_cards=by_name[sec].show_on_match_cards,
        )
        for sec in PRIVACY_SECTIONS
    }


def get_or_create_profile(db: Session, user: User) -> Tuple[UnifiedProfile, Dict[str, Any]]:
    ensure_privacy_settings(db, user.id)
    rec = db.query(ProfileRecord).filter(ProfileRecord.user_id == user.id).first()
    if rec:
        profile = UnifiedProfile.model_validate_json(rec.profile_json)
        state = json.loads(rec.assessment_state_json or "{}")
        if not state:
            state = default_assessment_state()
        return profile, state

    profile = UnifiedProfile(
        profile_id=user.id,
        name=user.display_name,
        hard_constraints=HardConstraints(
            university=user.university or DEFAULT_UNIVERSITY,
            city=DEFAULT_CITY,
            campus=user.campus,
            department=user.department,
        ),
    )
    state = default_assessment_state()
    rec = ProfileRecord(
        user_id=user.id,
        profile_json=profile.model_dump_json(),
        assessment_state_json=json.dumps(state),
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return profile, state


def save_profile(
    db: Session,
    user: User,
    profile: UnifiedProfile,
    state: Dict[str, Any],
) -> None:
    privacy_map = ensure_privacy_settings(db, user.id)
    sync_profile_matching_flags(profile, privacy_map)

    user.display_name = profile.name
    user.campus = profile.hard_constraints.campus
    user.department = profile.hard_constraints.department
    if profile.hard_constraints.university:
        user.university = profile.hard_constraints.university

    rec = db.query(ProfileRecord).filter(ProfileRecord.user_id == user.id).first()
    if not rec:
        rec = ProfileRecord(
            user_id=user.id,
            profile_json=profile.model_dump_json(),
            assessment_state_json=json.dumps(state),
        )
        db.add(rec)
    else:
        rec.profile_json = profile.model_dump_json()
        rec.assessment_state_json = json.dumps(state)
        rec.updated_at = utcnow()
    db.commit()


def sync_profile_matching_flags(
    profile: UnifiedProfile,
    privacy_map: Dict[str, SectionPrivacyConfig],
) -> None:
    int_active = privacy_map["interests"].use_for_matching
    for i in profile.interests:
        i.is_active_for_matching = int_active

    val_active = privacy_map["values_and_philosophy"].use_for_matching
    for v in profile.values_and_philosophy:
        v.is_active_for_matching = val_active

    goal_active = privacy_map["goals"].use_for_matching
    for g in profile.goals:
        g.is_active_for_matching = goal_active


def effective_profile_for_matching(
    profile: UnifiedProfile,
    privacy_map: Dict[str, SectionPrivacyConfig],
) -> UnifiedProfile:
    copy_p = profile.model_copy(deep=True)
    sync_profile_matching_flags(copy_p, privacy_map)
    if not privacy_map["coping_and_regulation"].use_for_matching:
        copy_p.coping_and_regulation = None
    if not privacy_map["communication"].use_for_matching:
        copy_p.communication = None
    if not privacy_map["availability"].use_for_matching:
        copy_p.availability = None
    if not privacy_map["mbti"].use_for_matching:
        copy_p.mbti = None
    return copy_p


def hidden_sections_for_card(privacy_map: Dict[str, SectionPrivacyConfig]) -> Set[str]:
    return {sec for sec, cfg in privacy_map.items() if not cfg.show_on_match_cards}


def _active_cycle_runs(runs: List[DiscoveryRun], now: Optional[datetime] = None) -> List[DiscoveryRun]:
    current_time = now or utcnow()
    ordered = sorted(runs, key=lambda r: _ensure_utc(r.created_at))
    cycle: List[DiscoveryRun] = []
    for run in ordered:
        cycle.append(run)
        if len(cycle) == MAX_DISCOVERIES:
            unlock_time = add_one_year(cycle[-1].created_at)
            if current_time >= unlock_time:
                cycle = []
    return cycle


def get_discovery_status(
    db: Session,
    user_id: str,
    now: Optional[datetime] = None,
) -> DiscoveryQuotaStatus:
    runs = db.query(DiscoveryRun).filter(DiscoveryRun.user_id == user_id).all()
    active = _active_cycle_runs(runs, now=now)
    used = min(len(active), MAX_DISCOVERIES)
    remaining = max(0, MAX_DISCOVERIES - used)
    is_locked = used >= MAX_DISCOVERIES
    unlock_at = add_one_year(active[MAX_DISCOVERIES - 1].created_at).isoformat() if is_locked else None
    return DiscoveryQuotaStatus(
        runs_used=used,
        runs_remaining=remaining,
        max_runs=MAX_DISCOVERIES,
        is_locked=is_locked,
        unlock_at=unlock_at,
    )


def _strip_numeric_profile_fields(profile: UnifiedProfile) -> Dict[str, Any]:
    """
    Formats UnifiedProfile sections for user-facing /api/profile without internal weights/confidences/scores.
    """
    interests = [
        {
            "name": i.name,
            "category": i.category,
            "curiosity_level": i.curiosity_level,
        }
        for i in profile.interests
    ]
    values = [
        {
            "dimension": v.dimension,
            "summary": v.summary,
            "stance": v.stance,
        }
        for v in profile.values_and_philosophy
    ]
    coping = None
    if profile.coping_and_regulation:
        c = profile.coping_and_regulation
        coping = {
            "stress_response": {
                "primary_mode": c.stress_response.primary_mode,
                "description": c.stress_response.description,
            },
            "desired_support_from_others": {
                "primary_style": c.desired_support_from_others.primary_style,
                "description": c.desired_support_from_others.description,
            },
            "conflict_style": {
                "disposition": c.conflict_style.disposition,
                "description": c.conflict_style.description,
            },
        }
    comm = None
    if profile.communication:
        comm = {
            "cadence": profile.communication.cadence,
            "channels": list(profile.communication.channels),
            "directness": profile.communication.directness,
            "social_battery": profile.communication.social_battery,
        }
    goals = [
        {
            "title": g.title,
            "category": g.category,
            "timeframe": g.timeframe,
            "skills_offered": list(g.skills_offered),
            "complementary_skills_needed": list(g.complementary_skills_needed),
        }
        for g in profile.goals
    ]
    avail = None
    if profile.availability:
        avail = {
            "weekly_hours_capacity": profile.availability.weekly_hours_capacity,
            "preferred_windows": list(profile.availability.preferred_windows),
        }
    lessons = [
        {
            "lesson": l.lesson,
            "theme": l.theme,
            "share_with_matches": l.share_with_matches,
        }
        for l in profile.life_lessons
    ]
    return {
        "interests": interests,
        "values_and_philosophy": values,
        "coping_and_regulation": coping,
        "communication": comm,
        "goals": goals,
        "availability": avail,
        "life_lessons": lessons,
    }


def build_profile_response(db: Session, user: User) -> ProfileResponse:
    profile, state = get_or_create_profile(db, user)
    privacy_map = ensure_privacy_settings(db, user.id)
    cleaned = _strip_numeric_profile_fields(profile)
    completion = compute_completion_summary(profile, state)
    mbti_summary = None
    if profile.mbti:
        mbti_summary = QualitativeMBTISummary(
            type_code=profile.mbti.type_code,
            is_complete=profile.mbti.is_complete,
            answered_count=profile.mbti.answered_count,
            total_questions=profile.mbti.total_questions,
            instrument_disclaimer=profile.mbti.instrument_disclaimer,
        )
    return ProfileResponse(
        user=user_to_summary(user),
        bio_headline=profile.bio_headline,
        active_matching_modes=list(profile.active_matching_modes),
        mode_preference=profile.hard_constraints.mode_preference,
        interests=cleaned["interests"],
        values_and_philosophy=cleaned["values_and_philosophy"],
        coping_and_regulation=cleaned["coping_and_regulation"],
        communication=cleaned["communication"],
        goals=cleaned["goals"],
        availability=cleaned["availability"],
        life_lessons=cleaned["life_lessons"],
        mbti=mbti_summary,
        privacy_settings=privacy_map,
        completion=CompletionSummary(**completion),
    )


def apply_profile_patch(db: Session, user: User, patch: ProfilePatchPayload) -> ProfileResponse:
    profile, state = get_or_create_profile(db, user)
    privacy_map = ensure_privacy_settings(db, user.id)

    if patch.display_name is not None and patch.display_name.strip():
        profile.name = patch.display_name.strip()
    if patch.campus is not None:
        profile.hard_constraints.campus = patch.campus.strip() or None
    if patch.department is not None:
        profile.hard_constraints.department = patch.department.strip() or None
    if patch.mode_preference is not None:
        profile.hard_constraints.mode_preference = patch.mode_preference
        profile.hard_constraints.must_have_in_person = patch.mode_preference == "in_person"
    if patch.bio_headline is not None:
        profile.bio_headline = patch.bio_headline.strip() or None
    if patch.active_matching_modes is not None:
        if not patch.active_matching_modes:
            raise HTTPException(status_code=400, detail="Choose at least one matching mode.")
        profile.active_matching_modes = patch.active_matching_modes
        answered = set(state.get("answered_ids", []))
        answered.add("matching_modes")
        state["answered_ids"] = list(answered)

    if patch.interests is not None:
        profile.interests = [
            InterestSignal(
                name=str(item.get("name", "")).strip(),
                category=str(item.get("category", "general")).strip() or "general",
                curiosity_level=item.get("curiosity_level", "active_hobby"),
                importance=0.8 if item.get("curiosity_level") == "deep_dive" else 0.7,
                confidence=1.0,
                user_verified=True,
                is_active_for_matching=privacy_map["interests"].use_for_matching,
            )
            for item in patch.interests
            if str(item.get("name", "")).strip()
        ]

    if patch.values_and_philosophy is not None:
        profile.values_and_philosophy = [
            ValueSignal(
                dimension=str(item.get("dimension", "")).strip(),
                summary=str(item.get("summary", "")).strip() or "Personal reflection.",
                stance=max(-1.0, min(1.0, float(item.get("stance", 0.5)))),
                importance=0.8,
                confidence=1.0,
                user_verified=True,
                is_active_for_matching=privacy_map["values_and_philosophy"].use_for_matching,
            )
            for item in patch.values_and_philosophy
            if str(item.get("dimension", "")).strip()
        ]

    if patch.coping_and_regulation is not None:
        c = patch.coping_and_regulation
        sr = c.get("stress_response", {})
        ds = c.get("desired_support_from_others", {})
        cs = c.get("conflict_style", {})
        profile.coping_and_regulation = CopingProfile(
            stress_response=StressResponse(
                primary_mode=sr.get("primary_mode", "needs_space_first"),
                description=str(sr.get("description", "")).strip() or "Personal reflection.",
                confidence=1.0,
                user_verified=True,
            ),
            desired_support_from_others=SupportPreference(
                primary_style=ds.get("primary_style", "patient_sounding_board"),
                description=str(ds.get("description", "")).strip() or "Personal reflection.",
                confidence=1.0,
                user_verified=True,
            ),
            conflict_style=ConflictStyle(
                disposition=cs.get("disposition", "direct_calm"),
                description=str(cs.get("description", "")).strip() or "Personal reflection.",
                confidence=1.0,
                user_verified=True,
            ),
        )

    if patch.communication is not None:
        cm = patch.communication
        channels = cm.get("channels") or ["async_text"]
        profile.communication = CommunicationProfile(
            cadence=cm.get("cadence", "periodic_deep"),
            channels=channels,
            directness=cm.get("directness", "high_thoughtful"),
            social_battery=cm.get("social_battery", "introverted_social"),
        )

    if patch.goals is not None:
        profile.goals = [
            GoalSignal(
                title=str(g.get("title", "")).strip(),
                category=g.get("category", "personal_growth"),
                timeframe=g.get("timeframe", "short_term"),
                skills_offered=[str(s).strip().lower().replace(" ", "_") for s in g.get("skills_offered", []) if str(s).strip()],
                complementary_skills_needed=[
                    str(s).strip().lower().replace(" ", "_")
                    for s in g.get("complementary_skills_needed", [])
                    if str(s).strip()
                ],
                user_verified=True,
                is_active_for_matching=privacy_map["goals"].use_for_matching,
            )
            for g in patch.goals
            if str(g.get("title", "")).strip()
        ]

    if patch.availability is not None:
        av = patch.availability
        profile.availability = AvailabilityProfile(
            weekly_hours_capacity=max(0, min(40, int(av.get("weekly_hours_capacity", 6)))),
            preferred_windows=[str(w).strip() for w in av.get("preferred_windows", []) if str(w).strip()],
        )

    if patch.life_lessons is not None:
        profile.life_lessons = [
            LifeLessonSignal(
                lesson=str(l.get("lesson", "")).strip(),
                theme=str(l.get("theme", "personal_reflection")).strip() or "personal_reflection",
                share_with_matches=bool(l.get("share_with_matches", False)),
                source="user_edited",
                confidence=1.0,
                user_verified=True,
            )
            for l in patch.life_lessons
            if str(l.get("lesson", "")).strip()
        ]

    if patch.privacy_settings is not None:
        for sec, cfg in patch.privacy_settings.items():
            if sec not in PRIVACY_SECTIONS:
                continue
            row = (
                db.query(PrivacySetting)
                .filter(PrivacySetting.user_id == user.id, PrivacySetting.section_name == sec)
                .first()
            )
            if row:
                row.use_for_matching = cfg.use_for_matching
                row.show_on_match_cards = cfg.show_on_match_cards
                row.updated_at = utcnow()
            else:
                db.add(
                    PrivacySetting(
                        user_id=user.id,
                        section_name=sec,
                        use_for_matching=cfg.use_for_matching,
                        show_on_match_cards=cfg.show_on_match_cards,
                    )
                )
        db.commit()

    save_profile(db, user, profile, state)
    return build_profile_response(db, user)


def _hydrate_match_card(
    db: Session,
    viewer: User,
    viewer_profile: UnifiedProfile,
    viewer_privacy: Dict[str, SectionPrivacyConfig],
    matched_user_id: str,
    mode: MatchingMode,
    saved_ids: Set[str],
    status_override: Optional[str] = None,
    tier_override: Optional[str] = None,
) -> Optional[UserFacingMatchCard]:
    target_user = db.query(User).filter(User.id == matched_user_id).first()
    if not target_user:
        return None
    target_profile, _ = get_or_create_profile(db, target_user)
    target_privacy = ensure_privacy_settings(db, target_user.id)

    viewer_eff = effective_profile_for_matching(viewer_profile, viewer_privacy)
    target_eff = effective_profile_for_matching(target_profile, target_privacy)
    scored = engine.evaluate_and_rank_pair(viewer_eff, target_eff, mode=mode)

    hidden = hidden_sections_for_card(target_privacy)
    raw_card = MatchExplainer.generate_discovery_card(
        viewer_eff,
        target_eff,
        scored,
        candidate_hidden_sections=hidden,
    )
    tier = tier_override or scored.confidence_tier
    status = status_override or scored.recommendation_status
    if status not in ("recommended", "preliminary_match"):
        status = "preliminary_match" if tier == "preliminary" else "recommended"

    know_copy = HOW_MUCH_WE_KNOW_COPY.get(tier, HOW_MUCH_WE_KNOW_COPY["moderate"])
    card_dict = raw_card.model_dump()
    card_dict["transparency_note"] = know_copy
    if "bio" in hidden:
        card_dict["target_headline"] = None

    return UserFacingMatchCard(
        matched_user_id=target_user.id,
        display_name=target_user.display_name,
        campus=target_user.campus,
        department=target_user.department,
        recommendation_status=status,  # type: ignore[arg-type]
        how_much_we_know=know_copy,
        is_saved=target_user.id in saved_ids,
        card=card_dict,
    )


def run_discovery(
    db: Session,
    user: User,
    mode: MatchingMode,
    confirm: bool,
) -> DiscoveryRunResponse:
    if not confirm:
        raise HTTPException(
            status_code=400,
            detail="Please confirm before using one of your discovery opportunities.",
        )

    quota = get_discovery_status(db, user.id)
    if quota.is_locked:
        raise HTTPException(
            status_code=403,
            detail={
                "message": "Both discovery opportunities have been used.",
                "unlock_at": quota.unlock_at,
            },
        )

    viewer_profile, viewer_state = get_or_create_profile(db, user)
    completion = compute_completion_summary(viewer_profile, viewer_state)
    if not completion["required_complete"]:
        raise HTTPException(
            status_code=400,
            detail="Please finish the required onboarding steps before running discovery.",
        )
    if mode not in viewer_profile.active_matching_modes:
        raise HTTPException(
            status_code=400,
            detail=f"You have not opted into {mode.replace('_', ' ')}. Enable it in your profile first.",
        )

    viewer_privacy = ensure_privacy_settings(db, user.id)
    viewer_eff = effective_profile_for_matching(viewer_profile, viewer_privacy)

    same_uni_users = (
        db.query(User)
        .filter(
            User.id != user.id,
            func.lower(User.university) == user.university.strip().lower(),
        )
        .all()
    )
    candidate_effs: List[UnifiedProfile] = []
    for cand in same_uni_users:
        cand_profile, _ = get_or_create_profile(db, cand)
        cand_privacy = ensure_privacy_settings(db, cand.id)
        candidate_effs.append(effective_profile_for_matching(cand_profile, cand_privacy))

    ranked = engine.rank_candidates(viewer_eff, candidate_effs, mode=mode, top_k=len(candidate_effs))
    qualifying = [
        c for c in ranked if c.recommendation_status in ("recommended", "preliminary_match")
    ][:3]

    stored_entries = [
        {
            "matched_user_id": c.profile_b_id,
            "recommendation_status": c.recommendation_status,
            "confidence_tier": c.confidence_tier,
        }
        for c in qualifying
    ]

    import secrets
    run_row = DiscoveryRun(
        id=f"run_{secrets.token_hex(8)}",
        user_id=user.id,
        mode=mode,
        created_at=utcnow(),
        results_json=json.dumps(stored_entries),
    )
    db.add(run_row)
    db.commit()
    db.refresh(run_row)

    saved_ids = {
        s.matched_user_id
        for s in db.query(SavedMatch).filter(SavedMatch.user_id == user.id).all()
    }
    hydrated: List[UserFacingMatchCard] = []
    for entry in stored_entries:
        card = _hydrate_match_card(
            db,
            user,
            viewer_profile,
            viewer_privacy,
            entry["matched_user_id"],
            mode,
            saved_ids,
            status_override=entry["recommendation_status"],
            tier_override=entry["confidence_tier"],
        )
        if card:
            hydrated.append(card)

    empty_reason = None
    if len(hydrated) < 3:
        if len(hydrated) == 0:
            empty_reason = (
                "No fellow students at your university qualified for this mode right now. "
                "Other students may not have opted into this mode or have incompatible schedule or campus preferences."
            )
        else:
            empty_reason = (
                f"Showing {len(hydrated)} qualifying match{'es' if len(hydrated) == 1 else ''}. "
                "Other students either opted into different modes or did not share enough compatible ground."
            )

    updated_quota = get_discovery_status(db, user.id)
    return DiscoveryRunResponse(
        run_id=run_row.id,
        mode=mode,
        created_at=_ensure_utc(run_row.created_at).isoformat(),
        matches=hydrated,
        empty_reason=empty_reason,
        discovery_status=updated_quota,
    )


def get_latest_discovery(db: Session, user: User) -> DiscoveryRunResponse:
    quota = get_discovery_status(db, user.id)
    latest_run = (
        db.query(DiscoveryRun)
        .filter(DiscoveryRun.user_id == user.id)
        .order_by(DiscoveryRun.created_at.desc())
        .first()
    )
    if not latest_run:
        return DiscoveryRunResponse(
            run_id=None,
            mode=None,
            created_at=None,
            matches=[],
            empty_reason=None,
            discovery_status=quota,
        )

    viewer_profile, _ = get_or_create_profile(db, user)
    viewer_privacy = ensure_privacy_settings(db, user.id)
    saved_ids = {
        s.matched_user_id
        for s in db.query(SavedMatch).filter(SavedMatch.user_id == user.id).all()
    }

    stored_entries = json.loads(latest_run.results_json or "[]")
    hydrated: List[UserFacingMatchCard] = []
    for entry in stored_entries[:3]:
        card = _hydrate_match_card(
            db,
            user,
            viewer_profile,
            viewer_privacy,
            entry["matched_user_id"],
            latest_run.mode,  # type: ignore[arg-type]
            saved_ids,
            status_override=entry.get("recommendation_status"),
            tier_override=entry.get("confidence_tier"),
        )
        if card:
            hydrated.append(card)

    empty_reason = None
    if len(hydrated) < 3:
        if len(hydrated) == 0:
            empty_reason = "No qualifying matches were found in that discovery run."
        else:
            empty_reason = (
                f"Showing {len(hydrated)} qualifying match{'es' if len(hydrated) == 1 else ''}. "
                "No additional students qualified for this mode."
            )

    return DiscoveryRunResponse(
        run_id=latest_run.id,
        mode=latest_run.mode,  # type: ignore[arg-type]
        created_at=_ensure_utc(latest_run.created_at).isoformat(),
        matches=hydrated,
        empty_reason=empty_reason,
        discovery_status=quota,
    )


def list_saved_matches(db: Session, user: User) -> List[SavedMatchItem]:
    rows = (
        db.query(SavedMatch)
        .filter(SavedMatch.user_id == user.id)
        .order_by(SavedMatch.created_at.desc())
        .all()
    )
    viewer_profile, _ = get_or_create_profile(db, user)
    viewer_privacy = ensure_privacy_settings(db, user.id)
    saved_ids = {r.matched_user_id for r in rows}

    items: List[SavedMatchItem] = []
    for r in rows:
        hydrated = _hydrate_match_card(
            db,
            user,
            viewer_profile,
            viewer_privacy,
            r.matched_user_id,
            r.mode,  # type: ignore[arg-type]
            saved_ids,
        )
        if hydrated:
            items.append(
                SavedMatchItem(
                    matched_user_id=hydrated.matched_user_id,
                    display_name=hydrated.display_name,
                    campus=hydrated.campus,
                    department=hydrated.department,
                    mode=r.mode,  # type: ignore[arg-type]
                    saved_at=_ensure_utc(r.created_at).isoformat(),
                    how_much_we_know=hydrated.how_much_we_know,
                    card=hydrated.card,
                )
            )
    return items


def save_match_for_user(
    db: Session,
    user: User,
    matched_user_id: str,
    mode: MatchingMode,
    discovery_run_id: Optional[str] = None,
) -> SavedMatchItem:
    if matched_user_id == user.id:
        raise HTTPException(status_code=400, detail="Cannot save yourself as a match.")
    target = db.query(User).filter(User.id == matched_user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="Matched profile not found.")

    existing = (
        db.query(SavedMatch)
        .filter(
            SavedMatch.user_id == user.id,
            SavedMatch.matched_user_id == matched_user_id,
        )
        .first()
    )
    if not existing:
        existing = SavedMatch(
            user_id=user.id,
            matched_user_id=matched_user_id,
            mode=mode,
            discovery_run_id=discovery_run_id,
            created_at=utcnow(),
        )
        db.add(existing)
        db.commit()
        db.refresh(existing)

    viewer_profile, _ = get_or_create_profile(db, user)
    viewer_privacy = ensure_privacy_settings(db, user.id)
    hydrated = _hydrate_match_card(
        db,
        user,
        viewer_profile,
        viewer_privacy,
        matched_user_id,
        mode,
        {matched_user_id},
    )
    assert hydrated is not None
    return SavedMatchItem(
        matched_user_id=hydrated.matched_user_id,
        display_name=hydrated.display_name,
        campus=hydrated.campus,
        department=hydrated.department,
        mode=mode,
        saved_at=_ensure_utc(existing.created_at).isoformat(),
        how_much_we_know=hydrated.how_much_we_know,
        card=hydrated.card,
    )


def remove_saved_match(db: Session, user: User, matched_user_id: str) -> None:
    db.query(SavedMatch).filter(
        SavedMatch.user_id == user.id,
        SavedMatch.matched_user_id == matched_user_id,
    ).delete()
    db.commit()


def delete_user_data(db: Session, user: User) -> ProfileResponse:
    """
    Clears profile reflections, onboarding state, privacy overrides, and saved matches,
    keeping the account and discovery_runs intact so the 2-discovery quota persists.
    """
    blank_profile = UnifiedProfile(
        profile_id=user.id,
        name=user.display_name,
        hard_constraints=HardConstraints(
            university=user.university or DEFAULT_UNIVERSITY,
            city=DEFAULT_CITY,
        ),
    )
    blank_state = default_assessment_state()
    user.campus = None
    user.department = None

    rec = db.query(ProfileRecord).filter(ProfileRecord.user_id == user.id).first()
    if rec:
        rec.profile_json = blank_profile.model_dump_json()
        rec.assessment_state_json = json.dumps(blank_state)
        rec.updated_at = utcnow()
    else:
        db.add(
            ProfileRecord(
                user_id=user.id,
                profile_json=blank_profile.model_dump_json(),
                assessment_state_json=json.dumps(blank_state),
            )
        )

    db.query(SavedMatch).filter(SavedMatch.user_id == user.id).delete()
    db.query(PrivacySetting).filter(PrivacySetting.user_id == user.id).delete()
    db.commit()
    ensure_privacy_settings(db, user.id)
    return build_profile_response(db, user)


def delete_user_account(db: Session, user: User) -> None:
    """
    Permanently deletes the user and all associated data (sessions, profile, privacy settings,
    discovery runs, saved matches, and auth challenges).
    """
    db.query(SavedMatch).filter(
        (SavedMatch.user_id == user.id) | (SavedMatch.matched_user_id == user.id)
    ).delete(synchronize_session=False)
    db.query(AuthChallenge).filter(AuthChallenge.university_email == user.university_email).delete()
    db.delete(user)
    db.commit()
