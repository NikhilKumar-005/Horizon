"""Precompute score-free analysis, Top-3 matches, and What-If presets into /public/demo-data."""

from __future__ import annotations

import asyncio
import json
import re
from pathlib import Path
from typing import Any

from data.seed_loader import get_login_personas, load_seed_students
from engine.confidence import assess_anchor_confidence
from engine.ranking import evaluate_discovery_matches
from engine.signals.profile_signals import aggregate_profile_signals
from engine.signals.seed_cache import load_seed_signals
from schemas.api import (
    ENGINE_LABEL,
    AnalyzeResponse,
    DemoPersonasResponse,
    DemoPersonaSummary,
    WhatIfRequest,
    to_match_response,
)
from schemas.student import LookingForMode

from api.whatif import post_whatif
from scripts.precompute_presets import SAM_ENRICHED_UPDATES, WHATIF_SINGLE_PRESETS

REPO_ROOT = Path(__file__).resolve().parents[2]
PUBLIC_DEMO_DIR = REPO_ROOT / "public" / "demo-data"
PERSONAS_OUT_DIR = PUBLIC_DEMO_DIR / "personas"

_FORBIDDEN_KEYS = frozenset(
    {"internalScore", "internal_score", "internalRankComposite", "internal_rank_composite"}
)
_MODES: tuple[LookingForMode | str, ...] = ("all", "friend", "study", "project", "conversation")


def _assert_no_scores_or_percentages(payload: Any) -> None:
    if isinstance(payload, dict):
        for key, val in payload.items():
            if key in _FORBIDDEN_KEYS:
                raise ValueError(f"Forbidden internal score key in precomputed output: {key}")
            _assert_no_scores_or_percentages(val)
    elif isinstance(payload, list):
        for item in payload:
            _assert_no_scores_or_percentages(item)
    elif isinstance(payload, str) and re.search(r"\d+%", payload):
        raise ValueError(f"Forbidden percentage string in precomputed output: {payload}")


async def _compute_whatif_sync_safe(req: WhatIfRequest) -> dict[str, Any]:
    res = await post_whatif(req)
    return res.model_dump(by_alias=True, exclude_none=True)


def run_precompute() -> int:
    all_students = load_seed_students()
    personas = get_login_personas()
    load_seed_signals()

    PUBLIC_DEMO_DIR.mkdir(parents=True, exist_ok=True)
    PERSONAS_OUT_DIR.mkdir(parents=True, exist_ok=True)

    summaries: list[DemoPersonaSummary] = []

    for persona in personas:
        summaries.append(
            DemoPersonaSummary(
                id=persona.id,
                display_name=persona.display_name,
                email=persona.email,
                program=persona.program,
                year=persona.year,
                persona_tagline=persona.persona_tagline,
                looking_for=persona.looking_for,
                orb_signature=persona.orb_signature,
                answered_count=persona.answered_count,
                evidence_tier=assess_anchor_confidence(persona).tier,
            )
        )

        agg = aggregate_profile_signals(persona)
        analysis = AnalyzeResponse(
            crisis_triggered=agg.crisis_triggered,
            dimensions=agg.dimensions,
            maturity_markers=list(agg.maturity_markers),
            stance_reasoning_outcomes=agg.stance_reasoning_outcomes,
            follow_ups=list(agg.follow_ups),
            evidence_level=agg.evidence_level,
            confidence_band=agg.confidence_band,
            distinct_substantive_answers=agg.distinct_substantive_answers,
            established_count=agg.established_count,
            signals=list(agg.all_signals),
        ).model_dump(by_alias=True, exclude_none=True)

        match_by_mode: dict[str, Any] = {}
        for mode in _MODES:
            raw_res = evaluate_discovery_matches(persona, all_students, mode)
            match_by_mode[str(mode)] = to_match_response(raw_res).model_dump(
                by_alias=True, exclude_none=True
            )

        whatif_shifts: dict[str, Any] = {}
        for preset_key, _label, mods in WHATIF_SINGLE_PRESETS:
            req = WhatIfRequest(anchor=persona, modifications=mods, requested_mode="all")
            whatif_shifts[preset_key] = asyncio.run(_compute_whatif_sync_safe(req))

        if persona.id == "sam":
            enriched_sam = persona.model_copy(update=SAM_ENRICHED_UPDATES)
            enriched_res = evaluate_discovery_matches(enriched_sam, all_students, "all")
            whatif_shifts["sam-enriched"] = {
                "engineLabel": ENGINE_LABEL,
                "result": to_match_response(enriched_res).model_dump(
                    by_alias=True, exclude_none=True
                ),
                "diffs": [],
            }

        bundle = {
            "version": "1.0.0",
            "engineLabel": ENGINE_LABEL,
            "personaId": persona.id,
            "analysis": analysis,
            "matchByMode": match_by_mode,
            "whatIfShifts": whatif_shifts,
        }
        _assert_no_scores_or_percentages(bundle)

        out_file = PERSONAS_OUT_DIR / f"{persona.id}.json"
        out_file.write_text(
            json.dumps(bundle, separators=(",", ":"), ensure_ascii=False) + "\n",
            encoding="utf-8",
        )

    university = personas[0].university if personas else "Horizon Demo University"
    index_payload = {
        "version": "1.0.0",
        "engineLabel": ENGINE_LABEL,
        "personas": DemoPersonasResponse(
            university=university, personas=summaries
        ).model_dump(by_alias=True, exclude_none=True),
        "whatIfPresetKeys": [item[0] for item in WHATIF_SINGLE_PRESETS],
    }
    _assert_no_scores_or_percentages(index_payload)
    (PUBLIC_DEMO_DIR / "index.json").write_text(
        json.dumps(index_payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    return len(personas)


if __name__ == "__main__":
    count = run_precompute()
    print(f"Precomputed static demo bundles for {count} personas -> {PUBLIC_DEMO_DIR}")
