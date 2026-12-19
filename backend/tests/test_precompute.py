import json
import re
from pathlib import Path
from typing import Any

from schemas.api import (
    ENGINE_LABEL,
    AnalyzeResponse,
    DemoPersonasResponse,
    MatchResponse,
    WhatIfResponse,
)

REPO_ROOT = Path(__file__).resolve().parents[2]
PUBLIC_DEMO_DIR = REPO_ROOT / "public" / "demo-data"


def _walk_no_scores(payload: Any) -> None:
    if isinstance(payload, dict):
        for key, val in payload.items():
            assert key not in {
                "internalScore",
                "internal_score",
                "internalRankComposite",
                "internal_rank_composite",
            }
            _walk_no_scores(val)
    elif isinstance(payload, list):
        for item in payload:
            _walk_no_scores(item)
    elif isinstance(payload, str):
        assert not re.search(r"\d+%", payload)


def test_precomputed_demo_json_bundles_validate_and_have_no_scores() -> None:
    index_path = PUBLIC_DEMO_DIR / "index.json"
    assert index_path.exists()
    index_raw = json.loads(index_path.read_text(encoding="utf-8"))
    assert index_raw["engineLabel"] == ENGINE_LABEL
    personas_resp = DemoPersonasResponse.model_validate(index_raw["personas"])
    assert len(personas_resp.personas) == 6
    _walk_no_scores(index_raw)

    for persona in personas_resp.personas:
        bundle_path = PUBLIC_DEMO_DIR / "personas" / f"{persona.id}.json"
        assert bundle_path.exists()
        raw = json.loads(bundle_path.read_text(encoding="utf-8"))
        _walk_no_scores(raw)

        analysis = AnalyzeResponse.model_validate(raw["analysis"])
        assert analysis.engine_label == ENGINE_LABEL

        match_all = MatchResponse.model_validate(raw["matchByMode"]["all"])
        if persona.id == "sam":
            assert match_all.insufficient_evidence is True
            assert match_all.matches == []
        else:
            assert match_all.insufficient_evidence is False
            assert len(match_all.matches) == 3

        assert "cope-talk" in raw["whatIfShifts"]
        WhatIfResponse.model_validate(raw["whatIfShifts"]["cope-talk"])
