import io
import json
import logging
import re
from typing import Any

from app.main import create_app
from core.rate_limit import SlidingWindowRateLimiter
from data.seed_loader import find_student_by_id
from fastapi.testclient import TestClient
from schemas.api import ENGINE_LABEL

_FORBIDDEN_SCORE_KEYS = frozenset(
    {"internalScore", "internal_score", "internalRankComposite", "internal_rank_composite"}
)


def _walk_json_check(payload: Any) -> None:
    if isinstance(payload, dict):
        for key, val in payload.items():
            assert key not in _FORBIDDEN_SCORE_KEYS, f"Forbidden score key exposed: {key}"
            _walk_json_check(val)
    elif isinstance(payload, list):
        for item in payload:
            _walk_json_check(item)
    elif isinstance(payload, str):
        assert not re.search(r"\d+%", payload), (
            f"Forbidden percentage string in UI payload: {payload}"
        )


def test_health_and_demo_personas_endpoints() -> None:
    app = create_app()
    with TestClient(app) as client:
        health = client.get("/health")
        assert health.status_code == 200
        body = health.json()
        assert body["status"] == "ok"
        assert body["engine"] == ENGINE_LABEL
        _walk_json_check(body)

        personas_res = client.get("/v1/demo/personas")
        assert personas_res.status_code == 200
        p_body = personas_res.json()
        assert len(p_body["personas"]) == 6
        assert {p["id"] for p in p_body["personas"]} == {
            "aarav",
            "meera",
            "kabir",
            "zoya",
            "rohan",
            "sam",
        }
        _walk_json_check(p_body)


def test_analyze_match_whatif_endpoints_expose_zero_scores_and_zero_text_logs() -> None:
    app = create_app()
    logger = logging.getLogger("horizon.api")
    log_stream = io.StringIO()
    handler = logging.StreamHandler(log_stream)
    logger.addHandler(handler)

    try:
        aarav = find_student_by_id("aarav")
        sam = find_student_by_id("sam")
        assert aarav is not None and sam is not None

        secret_phrase = "SUPER_SECRET_USER_REFLECTION_CANARY"
        with TestClient(app) as client:
            # 1. Analyze free text + crisis safety
            analyze_res = client.post(
                "/v1/analyze",
                json={
                    "textAnswers": [
                        {
                            "answerId": "ans-1",
                            "text": f"Please tell me straight when ideas break; {secret_phrase}.",
                        }
                    ],
                    "scenarioAnswers": [{"scenarioId": "sc-10", "optionId": "a"}],
                },
            )
            assert analyze_res.status_code == 200
            a_body = analyze_res.json()
            assert a_body["crisisTriggered"] is False
            assert a_body["dimensions"]["communication"]["status"] == "established"
            _walk_json_check(a_body)

            crisis_res = client.post(
                "/v1/analyze",
                json={
                    "textAnswers": [
                        {"answerId": "c1", "text": "Lately I want to die and hurt myself."}
                    ]
                },
            )
            assert crisis_res.status_code == 200
            assert crisis_res.json()["crisisTriggered"] is True
            assert crisis_res.json()["signals"] == []

            # 2. Match endpoint (Aarav + Sam sparse safeguard)
            aarav_payload = aarav.model_dump(by_alias=True, exclude_none=True)
            sam_payload = sam.model_dump(by_alias=True, exclude_none=True)

            match_res = client.post(
                "/v1/match",
                json={"anchor": aarav_payload, "requestedMode": "all"},
            )
            assert match_res.status_code == 200
            m_body = match_res.json()
            assert m_body["insufficientEvidence"] is False
            assert len(m_body["matches"]) == 3
            assert m_body["engineLabel"] == ENGINE_LABEL
            _walk_json_check(m_body)

            sam_res = client.post("/v1/match", json={"anchor": sam_payload, "requestedMode": "all"})
            assert sam_res.status_code == 200
            assert sam_res.json()["insufficientEvidence"] is True
            assert sam_res.json()["matches"] == []
            _walk_json_check(sam_res.json())

            # 3. What-If endpoint
            whatif_res = client.post(
                "/v1/whatif",
                json={
                    "anchor": aarav_payload,
                    "requestedMode": "all",
                    "modifications": {
                        "copingStyle": "Talks stress out immediately with trusted friends.",
                        "communicationStyle": "Talks through half-formed ideas aloud.",
                        "lookingFor": ["project", "conversation", "study"],
                        "clearStressCommInsights": True,
                    },
                },
            )
            assert whatif_res.status_code == 200
            w_body = whatif_res.json()
            assert len(w_body["result"]["matches"]) == 3
            assert len(w_body["diffs"]) >= 3
            _walk_json_check(w_body)

            # Verify POST-only routes reject GET
            for route in ("/v1/analyze", "/v1/match", "/v1/whatif"):
                assert client.get(route).status_code == 405

        logged = log_stream.getvalue()
        assert "horizon_api_request" in logged
        assert secret_phrase not in logged
        assert aarav.email not in logged
        assert "want to die" not in logged
    finally:
        logger.removeHandler(handler)


def test_rate_limiter_enforces_429_and_validation_hides_input() -> None:
    app = create_app()
    app.state.rate_limiter = SlidingWindowRateLimiter(max_requests=2, window_seconds=60.0)

    with TestClient(app) as client:
        # First 2 allowed; 3rd trips 429
        bad_canary = "INVALID_CANARY_TEXT_MUST_NOT_ECHO"
        r1 = client.post(
            "/v1/analyze", json={"textAnswers": [{"answerId": "", "text": bad_canary}]}
        )
        assert r1.status_code == 422
        assert bad_canary not in json.dumps(r1.json())

        r2 = client.post("/v1/analyze", json={"textAnswers": [{"answerId": "a1", "text": "hello"}]})
        assert r2.status_code == 200

        r3 = client.post("/v1/analyze", json={"textAnswers": [{"answerId": "a2", "text": "hello"}]})
        assert r3.status_code == 429
        assert r3.json()["error"] == "rate_limit_exceeded"
        assert "Retry-After" in r3.headers


def test_openapi_schema_and_generated_ts_contract_in_sync() -> None:
    from pathlib import Path

    backend_dir = Path(__file__).resolve().parents[1]
    schema_path = backend_dir / "openapi.json"
    ts_types_path = backend_dir.parent / "src" / "types" / "api.generated.ts"
    assert schema_path.exists()
    assert ts_types_path.exists()

    app = create_app()
    committed_schema = json.loads(schema_path.read_text(encoding="utf-8"))
    assert committed_schema == app.openapi()
    schema_text = schema_path.read_text(encoding="utf-8")
    for forbidden in _FORBIDDEN_SCORE_KEYS:
        assert forbidden not in schema_text

    ts_text = ts_types_path.read_text(encoding="utf-8")
    routes = ('"/health"', '"/v1/analyze"', '"/v1/match"', '"/v1/whatif"', '"/v1/demo/personas"')
    for route in routes:
        assert route in ts_text

