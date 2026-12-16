from __future__ import annotations
import argparse
import json
import re
from typing import List

from data.synthetic_profiles import get_synthetic_profiles
from backend.config import DEFAULT_CITY, DEFAULT_UNIVERSITY
from backend.db import (
    AuthChallenge,
    DiscoveryRun,
    PrivacySetting,
    ProfileRecord,
    SavedMatch,
    SessionToken,
    User,
    get_session_factory,
    init_db,
)
from backend.services import PRIVACY_SECTIONS, sync_profile_matching_flags, ensure_privacy_settings


def make_demo_email(name: str) -> str:
    cleaned = re.sub(r"[^a-z0-9\s]", "", name.lower()).strip()
    local = re.sub(r"\s+", ".", cleaned)
    return f"{local}@demo-university.edu"


def _infer_answered_ids(profile) -> List[str]:
    answered = ["identity_basics", "matching_modes"]
    if profile.bio_headline:
        answered.append("bio_headline")
    if any(i.user_verified for i in profile.interests):
        answered.append("interests_pick")
    for v in profile.values_and_philosophy:
        if v.user_verified and v.dimension == "intellectual_humility":
            answered.append("values_intellectual_humility")
        if v.user_verified and v.dimension == "craftsmanship":
            answered.append("values_craftsmanship")
    if profile.coping_and_regulation:
        c = profile.coping_and_regulation
        if c.stress_response.user_verified:
            answered.append("coping_stress_response")
        if c.desired_support_from_others.user_verified:
            if c.stress_response.primary_mode == "needs_space_first":
                answered.append("coping_support_after_space")
            else:
                answered.append("coping_support_general")
        if c.conflict_style.user_verified:
            answered.append("coping_conflict_style")
    if profile.communication:
        answered.append("communication_rhythm")
    if profile.goals:
        answered.append("goals_primary")
        if any(g.skills_offered or g.complementary_skills_needed for g in profile.goals):
            answered.append("goals_skills_synergy")
    if profile.availability:
        answered.append("availability_schedule")
    if profile.life_lessons:
        answered.append("life_lesson")
    return answered


def seed_demo_data(reset: bool = False, db_url: str | None = None) -> int:
    init_db(db_url)
    SessionLocal = get_session_factory(db_url)
    profiles = get_synthetic_profiles()

    with SessionLocal() as db:
        if reset:
            demo_users = db.query(User).filter(User.is_demo_account.is_(True)).all()
            demo_ids = [u.id for u in demo_users]
            if demo_ids:
                db.query(SavedMatch).filter(
                    (SavedMatch.user_id.in_(demo_ids)) | (SavedMatch.matched_user_id.in_(demo_ids))
                ).delete(synchronize_session=False)
                db.query(DiscoveryRun).filter(DiscoveryRun.user_id.in_(demo_ids)).delete(synchronize_session=False)
                db.query(SessionToken).filter(SessionToken.user_id.in_(demo_ids)).delete(synchronize_session=False)
                db.query(PrivacySetting).filter(PrivacySetting.user_id.in_(demo_ids)).delete(synchronize_session=False)
                db.query(ProfileRecord).filter(ProfileRecord.user_id.in_(demo_ids)).delete(synchronize_session=False)
                for u in demo_users:
                    db.query(AuthChallenge).filter(AuthChallenge.university_email == u.university_email).delete()
                    db.delete(u)
                db.commit()

        count = 0
        for _key, profile in profiles.items():
            email = make_demo_email(profile.name)
            existing = db.query(User).filter(User.id == profile.profile_id).first()
            if existing and not reset:
                continue

            university = profile.hard_constraints.university or DEFAULT_UNIVERSITY
            campus = profile.hard_constraints.campus
            department = profile.hard_constraints.department
            if not profile.hard_constraints.city:
                profile.hard_constraints.city = DEFAULT_CITY

            user = User(
                id=profile.profile_id,
                university_email=email,
                display_name=profile.name,
                university=university,
                campus=campus,
                department=department,
                is_demo_account=True,
            )
            db.add(user)
            db.flush()

            privacy_map = ensure_privacy_settings(db, user.id)
            sync_profile_matching_flags(profile, privacy_map)

            state = {
                "answered_ids": _infer_answered_ids(profile),
                "skipped_ids": [],
            }
            db.add(
                ProfileRecord(
                    user_id=user.id,
                    profile_json=profile.model_dump_json(),
                    assessment_state_json=json.dumps(state),
                )
            )
            count += 1

        db.commit()
        return count


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed HORIZON demo university accounts.")
    parser.add_argument(
        "--reset",
        action="store_true",
        help="Reset existing demo accounts, their profiles, sessions, discovery runs, and saved matches.",
    )
    args = parser.parse_args()
    seeded = seed_demo_data(reset=args.reset)
    action = "Reset and seeded" if args.reset else "Seeded"
    print(f"{action} {seeded} demo accounts for Horizon University.")


if __name__ == "__main__":
    main()
