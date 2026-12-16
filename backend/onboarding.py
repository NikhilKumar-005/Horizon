from __future__ import annotations
import json
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from compatibility.mbti import HORIZON_MBTI_QUESTIONS, MBTIEngine
from compatibility.models import (
    AvailabilityProfile,
    CommunicationProfile,
    ConflictStyle,
    CopingProfile,
    GoalSignal,
    InterestSignal,
    LifeLessonSignal,
    StressResponse,
    SupportPreference,
    UnifiedProfile,
    ValueSignal,
)

BANK_PATH = Path(__file__).resolve().parent / "onboarding_bank.json"


def load_question_bank() -> List[Dict[str, Any]]:
    with BANK_PATH.open("r", encoding="utf-8") as f:
        data = json.load(f)
    questions = data.get("questions", [])
    return sorted(questions, key=lambda q: q.get("priority", 999))


def default_assessment_state() -> Dict[str, Any]:
    return {
        "answered_ids": [],
        "skipped_ids": [],
    }


def _humanize(slug: str) -> str:
    return slug.replace("_", " ").strip()


def _has_value_dim(profile: UnifiedProfile, dim: str) -> bool:
    for v in profile.values_and_philosophy:
        if v.dimension.strip().lower() == dim.lower() and v.user_verified and v.confidence >= 0.6:
            return True
    return False


def _condition_met(
    cond: Optional[Dict[str, Any]],
    profile: UnifiedProfile,
    state: Dict[str, Any],
) -> bool:
    if not cond:
        return True
    field = cond.get("field")
    if field == "stress_response":
        if not profile.coping_and_regulation:
            return False
        actual = profile.coping_and_regulation.stress_response.primary_mode
        if "equals" in cond:
            return actual == cond["equals"]
        if "not_equals" in cond:
            return actual != cond["not_equals"]
    if field == "has_goal":
        actual = len(profile.goals) > 0
        return actual == bool(cond.get("equals", True))
    return True


def is_question_known(q_id: str, profile: UnifiedProfile, state: Dict[str, Any]) -> bool:
    answered = set(state.get("answered_ids", []))
    skipped = set(state.get("skipped_ids", []))
    if q_id in answered or q_id in skipped:
        return True

    if q_id == "identity_basics":
        return bool(
            profile.name.strip()
            and profile.hard_constraints.university
            and profile.hard_constraints.campus
            and profile.hard_constraints.department
        )
    if q_id == "matching_modes":
        # Only known if explicitly recorded in answered_ids (avoid treating default ["friendship"] as answered before asking)
        return False
    if q_id == "bio_headline":
        return bool(profile.bio_headline and profile.bio_headline.strip())
    if q_id == "interests_pick":
        return any(i.user_verified and i.confidence >= 0.6 for i in profile.interests)
    if q_id == "values_intellectual_humility":
        return _has_value_dim(profile, "intellectual_humility")
    if q_id == "values_craftsmanship":
        return _has_value_dim(profile, "craftsmanship")
    if q_id == "coping_stress_response":
        return profile.coping_and_regulation is not None and profile.coping_and_regulation.stress_response.user_verified
    if q_id in ("coping_support_after_space", "coping_support_general"):
        return (
            "coping_support_after_space" in answered
            or "coping_support_general" in answered
            or (
                profile.coping_and_regulation is not None
                and profile.coping_and_regulation.desired_support_from_others.user_verified
                and "coping_stress_response" not in answered
            )
        )
    if q_id == "coping_conflict_style":
        return profile.coping_and_regulation is not None and profile.coping_and_regulation.conflict_style.user_verified
    if q_id == "communication_rhythm":
        return profile.communication is not None
    if q_id == "goals_primary":
        return len(profile.goals) > 0
    if q_id == "goals_skills_synergy":
        return any(
            (len(g.skills_offered) > 0 or len(g.complementary_skills_needed) > 0)
            for g in profile.goals
        )
    if q_id == "availability_schedule":
        return profile.availability is not None
    if q_id == "life_lesson":
        return len(profile.life_lessons) > 0
    return False


def _next_mbti_question(profile: UnifiedProfile) -> Optional[Dict[str, Any]]:
    answered_mbti = profile.mbti.answers if profile.mbti else {}
    for idx, q in enumerate(HORIZON_MBTI_QUESTIONS, start=1):
        if q.id not in answered_mbti:
            return {
                "id": f"mbti:{q.id}",
                "required": True,
                "section": "mbti",
                "kind": "mbti_likert",
                "prompt": q.prompt,
                "helper": (
                    f"Personality reflection ({idx} of {len(HORIZON_MBTI_QUESTIONS)}). "
                    "HORIZON-developed assessment for conversational discovery — not an official Myers-Briggs instrument."
                ),
                "mbti_question_id": q.id,
                "option_a": q.option_a,
                "option_b": q.option_b,
                "step_index": idx,
                "total_steps": len(HORIZON_MBTI_QUESTIONS),
            }
    return None


def get_next_question(profile: UnifiedProfile, state: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    bank = load_question_bank()
    # 1. Required identity & modes first
    for q in bank:
        if q.get("priority", 999) < 30:
            if not is_question_known(q["id"], profile, state) and _condition_met(q.get("condition"), profile, state):
                return q

    # 2. Required 16-question MBTI-style reflection (resumable one at a time)
    mbti_q = _next_mbti_question(profile)
    if mbti_q is not None:
        return mbti_q

    # 3. Adaptive optional conversation questions
    for q in bank:
        if q.get("priority", 999) >= 30:
            if not is_question_known(q["id"], profile, state) and _condition_met(q.get("condition"), profile, state):
                return q

    return None


def is_required_complete(profile: UnifiedProfile, state: Dict[str, Any]) -> bool:
    has_identity = is_question_known("identity_basics", profile, state)
    has_modes = len(profile.active_matching_modes) >= 1 and (
        "matching_modes" in state.get("answered_ids", []) or bool(profile.active_matching_modes)
    )
    has_mbti = profile.mbti is not None and profile.mbti.is_complete
    return has_identity and has_modes and has_mbti


def compute_completion_summary(profile: UnifiedProfile, state: Dict[str, Any]) -> Dict[str, Any]:
    required_ok = is_required_complete(profile, state)
    missing_helpful = []
    if not any(i.user_verified for i in profile.interests):
        missing_helpful.append("a few interests")
    if not any(v.user_verified for v in profile.values_and_philosophy):
        missing_helpful.append("your values")
    if profile.coping_and_regulation is None:
        missing_helpful.append("how you recharge under stress")
    if not profile.goals:
        missing_helpful.append("what you're building or studying")

    if not required_ok:
        message = (
            "Please finish the required basics (your campus & department, what you're looking for, "
            "and the 16-item reflection) so we can find compatible matches."
        )
        stage = "needs_required"
    elif missing_helpful:
        suggestions = ", ".join(missing_helpful[:2])
        message = f"Your profile has enough to start; adding {suggestions} would help us explain matches better."
        stage = "enough_to_start"
    else:
        message = "Your profile has rich context — you're ready to discover thoughtful matches on campus."
        stage = "rich"

    return {
        "required_complete": required_ok,
        "stage": stage,
        "message": message,
    }


def build_learned_summary(profile: UnifiedProfile, state: Dict[str, Any]) -> List[Dict[str, str]]:
    """
    Produces a warm sidebar list of ONLY what the user actually answered — never invented.
    """
    summary: List[Dict[str, str]] = []
    answered = set(state.get("answered_ids", []))

    if is_question_known("identity_basics", profile, state):
        parts = [p for p in (profile.hard_constraints.campus, profile.hard_constraints.department) if p]
        summary.append({
            "label": "Campus & focus",
            "value": f"{profile.name} • {' · '.join(parts)}" if parts else profile.name,
        })

    if "matching_modes" in answered or len(profile.active_matching_modes) > 0:
        if "matching_modes" in answered or profile.mbti is not None:
            summary.append({
                "label": "Looking for",
                "value": ", ".join(_humanize(m) for m in profile.active_matching_modes),
            })

    if profile.mbti and profile.mbti.answered_count > 0:
        if profile.mbti.is_complete:
            summary.append({
                "label": "Reflection style",
                "value": f"{profile.mbti.type_code} (all {profile.mbti.total_questions} prompts answered)",
            })
        else:
            summary.append({
                "label": "Reflection progress",
                "value": f"{profile.mbti.answered_count} of {profile.mbti.total_questions} prompts answered",
            })

    if profile.bio_headline:
        summary.append({"label": "On your mind", "value": profile.bio_headline})

    verified_interests = [i.name for i in profile.interests if i.user_verified]
    if verified_interests:
        summary.append({"label": "Curiosities", "value": ", ".join(verified_interests)})

    verified_values = [_humanize(v.dimension).title() for v in profile.values_and_philosophy if v.user_verified]
    if verified_values:
        summary.append({"label": "Values explored", "value": ", ".join(verified_values)})

    if profile.coping_and_regulation:
        c = profile.coping_and_regulation
        items = []
        if c.stress_response.user_verified and ("coping_stress_response" in answered or c.stress_response.description):
            items.append(_humanize(c.stress_response.primary_mode))
        if c.desired_support_from_others.user_verified and (
            "coping_support_after_space" in answered
            or "coping_support_general" in answered
            or c.desired_support_from_others.description
        ):
            items.append(f"appreciates {_humanize(c.desired_support_from_others.primary_style)}")
        if c.conflict_style.user_verified and ("coping_conflict_style" in answered or c.conflict_style.description):
            items.append(f"handles conflict via {_humanize(c.conflict_style.disposition)}")
        if items:
            summary.append({"label": "Stress & repair", "value": " · ".join(items)})

    if profile.communication:
        summary.append({
            "label": "Rhythm",
            "value": f"{_humanize(profile.communication.cadence)} via {', '.join(_humanize(ch) for ch in profile.communication.channels)}",
        })

    if profile.goals:
        summary.append({
            "label": "Current goal",
            "value": "; ".join(g.title for g in profile.goals),
        })

    if profile.availability and profile.availability.preferred_windows:
        summary.append({
            "label": "Typical free windows",
            "value": ", ".join(_humanize(w) for w in profile.availability.preferred_windows),
        })

    if profile.life_lessons:
        lesson = profile.life_lessons[0]
        vis = "shared on match cards" if lesson.share_with_matches else "kept private"
        summary.append({"label": "Life lesson", "value": f"\"{lesson.lesson}\" ({vis})"})

    return summary


def apply_onboarding_answer(
    question_id: str,
    payload: Dict[str, Any],
    skip: bool,
    profile: UnifiedProfile,
    state: Dict[str, Any],
) -> Tuple[UnifiedProfile, Dict[str, Any]]:
    answered = list(state.get("answered_ids", []))
    skipped = list(state.get("skipped_ids", []))

    if skip:
        # Required questions cannot be skipped
        if question_id in ("identity_basics", "matching_modes") or question_id.startswith("mbti:"):
            raise ValueError("This step is required before discovering matches.")
        if question_id not in skipped:
            skipped.append(question_id)
        state["skipped_ids"] = skipped
        return profile, state

    if question_id == "identity_basics":
        display_name = str(payload.get("display_name", "")).strip()
        campus = str(payload.get("campus", "")).strip()
        department = str(payload.get("department", "")).strip()
        mode_pref = str(payload.get("mode_preference", "hybrid")).strip() or "hybrid"
        if not display_name or not campus or not department:
            raise ValueError("Please provide your name, campus, and department.")
        if mode_pref not in ("hybrid", "in_person", "remote"):
            mode_pref = "hybrid"
        profile.name = display_name
        profile.hard_constraints.university = "Horizon University"
        profile.hard_constraints.city = "Horizon City"
        profile.hard_constraints.campus = campus
        profile.hard_constraints.department = department
        profile.hard_constraints.mode_preference = mode_pref  # type: ignore[assignment]
        profile.hard_constraints.must_have_in_person = mode_pref == "in_person"

    elif question_id == "matching_modes":
        modes = payload.get("modes") or []
        valid_modes = {"friendship", "project_collaborator", "study_partner", "creative_partner", "professional_networking"}
        chosen = [m for m in modes if m in valid_modes]
        if not chosen:
            raise ValueError("Please choose at least one kind of connection.")
        profile.active_matching_modes = chosen  # type: ignore[assignment]

    elif question_id.startswith("mbti:"):
        mbti_qid = question_id.split(":", 1)[1]
        valid_ids = {q.id for q in HORIZON_MBTI_QUESTIONS}
        if mbti_qid not in valid_ids:
            raise ValueError("Unknown reflection prompt.")
        val = int(payload.get("value", 3))
        val = max(1, min(5, val))
        profile.mbti = MBTIEngine.score_assessment({mbti_qid: val}, previous_result=profile.mbti)

    elif question_id == "bio_headline":
        text = str(payload.get("text", "")).strip()
        if text:
            profile.bio_headline = text

    elif question_id == "interests_pick":
        items = payload.get("interests") or []
        parsed: List[InterestSignal] = []
        for raw in items[:8]:
            if isinstance(raw, str):
                name = raw.strip()
                curiosity = "active_hobby"
            elif isinstance(raw, dict):
                name = str(raw.get("name", "")).strip()
                curiosity = str(raw.get("curiosity_level", "active_hobby"))
            else:
                continue
            if not name:
                continue
            if curiosity not in ("casual", "active_hobby", "deep_dive"):
                curiosity = "active_hobby"
            parsed.append(
                InterestSignal(
                    name=name,
                    curiosity_level=curiosity,  # type: ignore[arg-type]
                    importance=0.8 if curiosity == "deep_dive" else 0.7,
                    confidence=1.0,
                    user_verified=True,
                )
            )
        if parsed:
            profile.interests = parsed

    elif question_id in ("values_intellectual_humility", "values_craftsmanship"):
        dim = "intellectual_humility" if question_id == "values_intellectual_humility" else "craftsmanship"
        stance = max(-1.0, min(1.0, float(payload.get("stance", 0.5))))
        importance = max(0.1, min(1.0, float(payload.get("importance", 0.8))))
        summary = str(payload.get("summary", "")).strip() or f"Personal reflection on {_humanize(dim)}."
        existing = [v for v in profile.values_and_philosophy if v.dimension.lower() != dim]
        existing.append(
            ValueSignal(
                dimension=dim,
                summary=summary,
                stance=stance,
                importance=importance,
                confidence=1.0,
                user_verified=True,
            )
        )
        profile.values_and_philosophy = existing

    elif question_id == "coping_stress_response":
        mode = str(payload.get("value", "")).strip()
        if mode not in ("needs_space_first", "immediate_dialogue", "distraction_action", "structured_analysis"):
            raise ValueError("Please pick a stress response option.")
        note = str(payload.get("summary", "")).strip() or f"Tends toward {_humanize(mode)}."
        if profile.coping_and_regulation is None:
            profile.coping_and_regulation = CopingProfile(
                stress_response=StressResponse(primary_mode=mode, description=note, confidence=1.0, user_verified=True),  # type: ignore[arg-type]
                desired_support_from_others=SupportPreference(primary_style="patient_sounding_board", description="", confidence=1.0, user_verified=False),
                conflict_style=ConflictStyle(disposition="direct_calm", description="", confidence=1.0, user_verified=False),
            )
        else:
            profile.coping_and_regulation.stress_response = StressResponse(
                primary_mode=mode, description=note, confidence=1.0, user_verified=True  # type: ignore[arg-type]
            )

    elif question_id in ("coping_support_after_space", "coping_support_general"):
        style = str(payload.get("value", "")).strip()
        if style not in ("patient_sounding_board", "active_problem_solving", "space_and_silence", "grounding_companionship"):
            raise ValueError("Please pick a support preference.")
        note = str(payload.get("summary", "")).strip() or f"Appreciates {_humanize(style)}."
        if profile.coping_and_regulation is None:
            profile.coping_and_regulation = CopingProfile(
                stress_response=StressResponse(primary_mode="needs_space_first", description="", confidence=1.0, user_verified=False),
                desired_support_from_others=SupportPreference(primary_style=style, description=note, confidence=1.0, user_verified=True),  # type: ignore[arg-type]
                conflict_style=ConflictStyle(disposition="direct_calm", description="", confidence=1.0, user_verified=False),
            )
        else:
            profile.coping_and_regulation.desired_support_from_others = SupportPreference(
                primary_style=style, description=note, confidence=1.0, user_verified=True  # type: ignore[arg-type]
            )

    elif question_id == "coping_conflict_style":
        disp = str(payload.get("value", "")).strip()
        if disp not in ("direct_calm", "gentle_async", "deliberative_pause", "immediate_confrontation"):
            raise ValueError("Please pick a conflict style.")
        note = str(payload.get("summary", "")).strip() or f"Approaches conflict via {_humanize(disp)}."
        if profile.coping_and_regulation is None:
            profile.coping_and_regulation = CopingProfile(
                stress_response=StressResponse(primary_mode="needs_space_first", description="", confidence=1.0, user_verified=False),
                desired_support_from_others=SupportPreference(primary_style="patient_sounding_board", description="", confidence=1.0, user_verified=False),
                conflict_style=ConflictStyle(disposition=disp, description=note, confidence=1.0, user_verified=True),  # type: ignore[arg-type]
            )
        else:
            profile.coping_and_regulation.conflict_style = ConflictStyle(
                disposition=disp, description=note, confidence=1.0, user_verified=True  # type: ignore[arg-type]
            )

    elif question_id == "communication_rhythm":
        cadence = str(payload.get("cadence", "periodic_deep"))
        if cadence not in ("daily_casual", "periodic_deep", "event_driven"):
            cadence = "periodic_deep"
        channels_raw = payload.get("channels") or ["async_text"]
        channels = [c for c in channels_raw if c in ("async_text", "voice_call", "in_person")] or ["async_text"]
        directness = str(payload.get("directness", "high_thoughtful"))
        if directness not in ("high_thoughtful", "high_blunt", "diplomatic_indirect"):
            directness = "high_thoughtful"
        profile.communication = CommunicationProfile(
            cadence=cadence,  # type: ignore[arg-type]
            channels=channels,  # type: ignore[arg-type]
            directness=directness,  # type: ignore[arg-type]
        )

    elif question_id == "goals_primary":
        cat = str(payload.get("category", "personal_growth"))
        if cat not in ("technical_project", "creative", "career", "academic", "personal_growth"):
            cat = "personal_growth"
        title = str(payload.get("title", "")).strip() or f"Exploring {_humanize(cat)}"
        profile.goals = [
            GoalSignal(
                title=title,
                category=cat,  # type: ignore[arg-type]
                user_verified=True,
            )
        ]

    elif question_id == "goals_skills_synergy":
        offered = [s.strip().lower().replace(" ", "_") for s in (payload.get("skills_offered") or []) if str(s).strip()]
        needed = [s.strip().lower().replace(" ", "_") for s in (payload.get("complementary_skills_needed") or []) if str(s).strip()]
        if profile.goals:
            profile.goals[0].skills_offered = offered
            profile.goals[0].complementary_skills_needed = needed

    elif question_id == "availability_schedule":
        windows = [str(w).strip() for w in (payload.get("preferred_windows") or []) if str(w).strip()]
        cap = int(payload.get("weekly_hours_capacity", 6))
        profile.availability = AvailabilityProfile(
            weekly_hours_capacity=max(1, min(40, cap)),
            preferred_windows=windows or ["weekday_evenings"],
        )

    elif question_id == "life_lesson":
        text = str(payload.get("lesson", "")).strip()
        share = bool(payload.get("share_with_matches", False))
        if text:
            profile.life_lessons = [
                LifeLessonSignal(
                    lesson=text,
                    theme="personal_reflection",
                    share_with_matches=share,
                    source="structured_form",
                    confidence=1.0,
                    user_verified=True,
                )
            ]

    else:
        raise ValueError(f"Unknown onboarding question: {question_id}")

    if question_id not in answered:
        answered.append(question_id)
    if question_id in skipped:
        skipped.remove(question_id)
    state["answered_ids"] = answered
    state["skipped_ids"] = skipped
    return profile, state
