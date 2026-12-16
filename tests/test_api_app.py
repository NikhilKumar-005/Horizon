from __future__ import annotations
import os
from datetime import timedelta
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient

from backend.config import DEMO_VERIFICATION_CODE
from backend.db import DiscoveryRun, PrivacySetting, ProfileRecord, SavedMatch, SessionToken, User, get_session_factory, init_db
from scripts.seed_demo import seed_demo_data
import server


FORBIDDEN_DIAGNOSTIC_KEYS = {
    "compatibility_score",
    "confidence_score",
    "internal_rank_score",
    "score_a",
    "score_b",
    "margin",
    "rank",
    "internal_rank",
    "diagnostics",
    "dimension_breakdown",
    "evaluated_dimensions",
}


def _assert_no_forbidden_keys_or_card_numbers(payload: Any, check_card_values: bool = False) -> None:
    if isinstance(payload, dict):
        for k, v in payload.items():
            assert k.lower() not in FORBIDDEN_DIAGNOSTIC_KEYS, f"Forbidden key leaked: {k}"
            if k == "card":
                _assert_no_forbidden_keys_or_card_numbers(v, check_card_values=True)
            else:
                _assert_no_forbidden_keys_or_card_numbers(v, check_card_values=check_card_values)
    elif isinstance(payload, list):
        for item in payload:
            _assert_no_forbidden_keys_or_card_numbers(item, check_card_values=check_card_values)
    elif check_card_values:
        assert not isinstance(payload, (int, float)), f"Numeric value leaked in card: {payload}"
        if isinstance(payload, str):
            assert "%" not in payload, f"Percentage leaked in card: {payload}"
            assert "Rank #" not in payload, f"Rank leaked in card: {payload}"


@pytest.fixture
def app_client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    db_file = tmp_path / "test_horizon.db"
    db_url = f"sqlite:///{db_file}"
    monkeypatch.setenv("HORIZON_DB_URL", db_url)
    monkeypatch.setenv("HORIZON_ALLOWED_DOMAINS", "demo-university.edu")
    monkeypatch.setenv("HORIZON_DEMO", "1")
    monkeypatch.setenv("HORIZON_LAB", "0")

    init_db(db_url)
    seed_demo_data(reset=True, db_url=db_url)

    with TestClient(server.app) as client:
        yield client, db_url


def _register_and_sign_in(client: TestClient, email: str, name: str = "Samira Patel") -> None:
    req = client.post("/api/auth/request-code", json={"university_email": email, "display_name": name})
    assert req.status_code == 200
    assert req.json()["demo_code"] == DEMO_VERIFICATION_CODE
    _assert_no_forbidden_keys_or_card_numbers(req.json())

    ver = client.post(
        "/api/auth/verify",
        json={"university_email": email, "code": DEMO_VERIFICATION_CODE, "display_name": name},
    )
    assert ver.status_code == 200
    _assert_no_forbidden_keys_or_card_numbers(ver.json())
    assert "horizon_session" in client.cookies


def _complete_required_onboarding(client: TestClient, name: str = "Samira Patel", mode_pref: str = "hybrid") -> None:
    # 1. Identity
    r1 = client.post(
        "/api/onboarding/answer",
        json={
            "question_id": "identity_basics",
            "answer": {
                "display_name": name,
                "campus": "North Campus",
                "department": "Computer Science",
                "mode_preference": mode_pref,
            },
        },
    )
    assert r1.status_code == 200
    assert r1.json()["question"]["id"] == "matching_modes"

    # 2. Matching modes
    r2 = client.post(
        "/api/onboarding/answer",
        json={
            "question_id": "matching_modes",
            "answer": {"modes": ["friendship", "project_collaborator"]},
        },
    )
    assert r2.status_code == 200

    # 3. Complete 16 MBTI prompts one by one (resumable)
    next_q = r2.json()["question"]
    for _ in range(16):
        assert next_q["id"].startswith("mbti:")
        step_resp = client.post(
            "/api/onboarding/answer",
            json={"question_id": next_q["id"], "answer": {"value": 4}},
        )
        assert step_resp.status_code == 200
        _assert_no_forbidden_keys_or_card_numbers(step_resp.json())
        next_q = step_resp.json()["question"]

    assert not next_q["id"].startswith("mbti:")


def test_auth_domain_restriction_and_lab_gating(app_client, monkeypatch: pytest.MonkeyPatch):
    client, _ = app_client

    # Non-university email blocked
    bad_req = client.post("/api/auth/request-code", json={"university_email": "student@gmail.com"})
    assert bad_req.status_code == 403

    # Allowed domain works, wrong code rejected
    good_req = client.post("/api/auth/request-code", json={"university_email": "new.student@demo-university.edu"})
    assert good_req.status_code == 200
    bad_ver = client.post(
        "/api/auth/verify",
        json={"university_email": "new.student@demo-university.edu", "code": "000000"},
    )
    assert bad_ver.status_code == 401

    # Lab endpoints and /lab hidden when HORIZON_LAB != 1
    assert client.get("/lab").status_code == 404
    assert client.get("/api/lab/profiles").status_code == 404
    assert client.get("/api/lab/rank/usr_alex").status_code == 404

    # Revealed when HORIZON_LAB=1
    monkeypatch.setenv("HORIZON_LAB", "1")
    assert client.get("/lab").status_code == 200
    assert client.get("/api/lab/profiles").status_code == 200


def test_onboarding_adaptive_branching_and_no_repeat(app_client):
    client, _ = app_client
    _register_and_sign_in(client, "aria.fern@demo-university.edu", "Aria Fern")

    # Cannot skip required question
    skip_req = client.post(
        "/api/onboarding/answer",
        json={"question_id": "identity_basics", "skip": True},
    )
    assert skip_req.status_code == 400

    _complete_required_onboarding(client, name="Aria Fern")

    seen_ids = set()
    # Step through remaining optional questions, choosing needs_space_first & goal to verify branching
    for _ in range(20):
        nxt = client.get("/api/onboarding/next")
        assert nxt.status_code == 200
        data = nxt.json()
        _assert_no_forbidden_keys_or_card_numbers(data)
        if data["done"]:
            break
        qid = data["question"]["id"]
        assert qid not in seen_ids, f"Question repeated: {qid}"
        seen_ids.add(qid)

        if qid == "bio_headline":
            ans = {"text": "Building small acoustic tools"}
            skip = False
        elif qid == "interests_pick":
            ans = {"interests": [{"name": "Machine Learning", "curiosity_level": "deep_dive"}]}
            skip = False
        elif qid in ("values_intellectual_humility", "values_craftsmanship"):
            ans = {"stance": 0.8, "summary": "Reflection note"}
            skip = False
        elif qid == "coping_stress_response":
            ans = {"value": "needs_space_first"}
            skip = False
        elif qid == "coping_support_after_space":
            ans = {"value": "patient_sounding_board"}
            skip = False
        elif qid == "coping_conflict_style":
            ans = {"value": "direct_calm"}
            skip = False
        elif qid == "goals_primary":
            ans = {"category": "technical_project", "title": "Build a sound mapper"}
            skip = False
        elif qid == "goals_skills_synergy":
            ans = {"skills_offered": ["python_backend"], "complementary_skills_needed": ["ui_ux"]}
            skip = False
        else:
            ans = {}
            skip = True

        resp = client.post("/api/onboarding/answer", json={"question_id": qid, "answer": ans, "skip": skip})
        assert resp.status_code == 200
        _assert_no_forbidden_keys_or_card_numbers(resp.json())

    assert "coping_support_after_space" in seen_ids
    assert "coping_support_general" not in seen_ids
    assert "goals_skills_synergy" in seen_ids
    assert client.get("/api/onboarding/next").json()["done"] is True


def test_two_discovery_lock_one_year_unlock_and_top3_cap(app_client):
    client, db_url = app_client
    _register_and_sign_in(client, "leo.park@demo-university.edu", "Leo Park")
    _complete_required_onboarding(client, name="Leo Park")

    # Add interests/values so matches qualify cleanly
    patch = client.patch(
        "/api/profile",
        json={
            "interests": [{"name": "Machine Learning", "curiosity_level": "deep_dive"}],
            "values_and_philosophy": [
                {"dimension": "intellectual_humility", "stance": 0.85, "summary": "Stay curious"},
                {"dimension": "craftsmanship", "stance": 0.8, "summary": "Careful work"},
            ],
        },
    )
    assert patch.status_code == 200
    _assert_no_forbidden_keys_or_card_numbers(patch.json())

    # Discovery 1 of 2
    d1 = client.post("/api/discover", json={"mode": "project_collaborator", "confirm": True})
    assert d1.status_code == 200
    d1_json = d1.json()
    _assert_no_forbidden_keys_or_card_numbers(d1_json)
    assert 1 <= len(d1_json["matches"]) <= 3
    assert d1_json["discovery_status"]["runs_used"] == 1
    assert d1_json["discovery_status"]["runs_remaining"] == 1
    assert d1_json["discovery_status"]["is_locked"] is False

    # GET /api/discover/latest returns saved set without spending second discovery
    latest = client.get("/api/discover/latest")
    assert latest.status_code == 200
    assert [m["matched_user_id"] for m in latest.json()["matches"]] == [
        m["matched_user_id"] for m in d1_json["matches"]
    ]
    assert client.get("/api/me").json()["discovery_status"]["runs_used"] == 1

    # Discovery 2 of 2 -> locked with unlock_at = created_at + 1 year
    d2 = client.post("/api/discover", json={"mode": "friendship", "confirm": True})
    assert d2.status_code == 200
    d2_json = d2.json()
    _assert_no_forbidden_keys_or_card_numbers(d2_json)
    assert len(d2_json["matches"]) <= 3
    assert d2_json["discovery_status"]["runs_used"] == 2
    assert d2_json["discovery_status"]["runs_remaining"] == 0
    assert d2_json["discovery_status"]["is_locked"] is True
    assert d2_json["discovery_status"]["unlock_at"] is not None

    # Discovery 3 blocked server-side
    d3 = client.post("/api/discover", json={"mode": "friendship", "confirm": True})
    assert d3.status_code == 403
    assert d3.json()["detail"]["unlock_at"] == d2_json["discovery_status"]["unlock_at"]

    # Fast-forward past 1 year after 2nd use -> unlocks
    SessionLocal = get_session_factory(db_url)
    with SessionLocal() as db:
        user = db.query(User).filter(User.university_email == "leo.park@demo-university.edu").first()
        runs = db.query(DiscoveryRun).filter(DiscoveryRun.user_id == user.id).order_by(DiscoveryRun.created_at.asc()).all()
        assert len(runs) == 2
        for r in runs:
            r.created_at = r.created_at - timedelta(days=366)
        db.commit()

    me_unlocked = client.get("/api/me")
    assert me_unlocked.status_code == 200
    _assert_no_forbidden_keys_or_card_numbers(me_unlocked.json())
    assert me_unlocked.json()["discovery_status"]["is_locked"] is False
    assert me_unlocked.json()["discovery_status"]["runs_used"] == 0
    assert me_unlocked.json()["discovery_status"]["runs_remaining"] == 2


def test_privacy_toggles_hide_fields_from_match_cards_and_saved_matches(app_client):
    client, _ = app_client

    # Sign in as Charlie and verify Alex sees Charlie's life lesson + shared ground/values first
    client.post("/api/auth/demo-login", json={"user_id": "usr_alex"})
    discover_res = client.post("/api/discover", json={"mode": "project_collaborator", "confirm": True})
    assert discover_res.status_code == 200
    matches = discover_res.json()["matches"]
    charlie_match = next((m for m in matches if m["matched_user_id"] == "usr_charlie"), None)
    assert charlie_match is not None
    assert charlie_match["card"]["shared_life_insight"] is not None
    assert len(charlie_match["card"]["aligned_perspectives"]) > 0

    # Save Charlie
    save_res = client.post(
        "/api/matches",
        json={"matched_user_id": "usr_charlie", "mode": "project_collaborator", "discovery_run_id": discover_res.json()["run_id"]},
    )
    assert save_res.status_code == 200
    _assert_no_forbidden_keys_or_card_numbers(save_res.json())

    # Now sign in as Charlie and turn off show_on_match_cards for life_lessons & goals & values
    client.post("/api/auth/demo-login", json={"user_id": "usr_charlie"})
    priv_res = client.patch(
        "/api/profile",
        json={
            "privacy_settings": {
                "life_lessons": {"use_for_matching": True, "show_on_match_cards": False},
                "goals": {"use_for_matching": True, "show_on_match_cards": False},
                "values_and_philosophy": {"use_for_matching": True, "show_on_match_cards": False},
            }
        },
    )
    assert priv_res.status_code == 200

    # Back as Alex: saved latest discovery and /api/matches must respect Charlie's hidden sections
    client.post("/api/auth/demo-login", json={"user_id": "usr_alex"})
    latest_alex = client.get("/api/discover/latest").json()
    _assert_no_forbidden_keys_or_card_numbers(latest_alex)
    charlie_latest = next(m for m in latest_alex["matches"] if m["matched_user_id"] == "usr_charlie")
    assert charlie_latest["card"]["shared_life_insight"] is None
    assert not any("Complementary skills:" in item for item in charlie_latest["card"]["complementary_dynamics"])
    assert not any("You both place weight on" in item for item in charlie_latest["card"]["aligned_perspectives"])

    saved_list = client.get("/api/matches").json()
    _assert_no_forbidden_keys_or_card_numbers(saved_list)
    assert saved_list[0]["card"]["shared_life_insight"] is None


def test_delete_my_data_and_delete_account_remove_db_rows(app_client):
    client, db_url = app_client
    _register_and_sign_in(client, "nina.chen@demo-university.edu", "Nina Chen")
    _complete_required_onboarding(client, name="Nina Chen")
    client.patch(
        "/api/profile",
        json={"interests": [{"name": "Acoustic Physics", "curiosity_level": "deep_dive"}]},
    )

    me_before = client.get("/api/me").json()
    user_id = me_before["user"]["id"]

    # Delete-my-data clears profile reflections while keeping account
    del_data = client.delete("/api/profile/data")
    assert del_data.status_code == 200
    assert del_data.json()["interests"] == []
    assert del_data.json()["mbti"] is None
    assert client.get("/api/me").status_code == 200

    # Delete-account permanently removes user and cascades everything
    del_acct = client.delete("/api/account")
    assert del_acct.status_code == 200
    assert client.get("/api/me").status_code == 401

    SessionLocal = get_session_factory(db_url)
    with SessionLocal() as db:
        assert db.query(User).filter(User.id == user_id).first() is None
        assert db.query(ProfileRecord).filter(ProfileRecord.user_id == user_id).first() is None
        assert db.query(PrivacySetting).filter(PrivacySetting.user_id == user_id).count() == 0
        assert db.query(SessionToken).filter(SessionToken.user_id == user_id).count() == 0
        assert db.query(DiscoveryRun).filter(DiscoveryRun.user_id == user_id).count() == 0
        assert db.query(SavedMatch).filter(SavedMatch.user_id == user_id).count() == 0


def test_no_numeric_scores_across_all_user_facing_endpoints(app_client):
    client, _ = app_client
    assert client.get("/api/health").status_code == 200
    _assert_no_forbidden_keys_or_card_numbers(client.get("/api/health").json())

    demo_accounts = client.get("/api/auth/demo-accounts")
    assert demo_accounts.status_code == 200
    _assert_no_forbidden_keys_or_card_numbers(demo_accounts.json())

    client.post("/api/auth/demo-login", json={"user_id": "usr_alex"})
    for endpoint in ("/api/me", "/api/onboarding/next", "/api/profile", "/api/discover/latest", "/api/matches"):
        resp = client.get(endpoint)
        assert resp.status_code == 200
        _assert_no_forbidden_keys_or_card_numbers(resp.json())
