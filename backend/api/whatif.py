from data.seed_loader import load_seed_students
from engine.ranking import evaluate_discovery_matches, rank_all_candidates
from fastapi import APIRouter
from schemas.api import WhatIfDiffItem, WhatIfRequest, WhatIfResponse, to_match_response
from schemas.student import StudentProfile

router = APIRouter(prefix="/v1", tags=["whatif"])


def _apply_modifications(req: WhatIfRequest) -> StudentProfile:
    mods = req.modifications
    updates: dict[str, object] = {}
    if mods.coping_style is not None:
        updates["coping_style"] = mods.coping_style
    if mods.communication_style is not None:
        updates["communication_style"] = mods.communication_style
    if mods.conflict_style is not None:
        updates["conflict_style"] = mods.conflict_style
    if mods.goals is not None:
        updates["goals"] = mods.goals
    if mods.looking_for is not None:
        updates["looking_for"] = mods.looking_for
    if mods.scenario_answers is not None:
        updates["scenario_answers"] = mods.scenario_answers
    if mods.clear_stress_comm_insights and req.anchor.insights:
        updates["insights"] = [
            ins
            for ins in req.anchor.insights
            if ins.theme not in {"Under stress", "Communication", "Goals"}
        ]
    return req.anchor.model_copy(update=updates)


@router.post("/whatif", response_model=WhatIfResponse, response_model_by_alias=True)
async def post_whatif(payload: WhatIfRequest) -> WhatIfResponse:
    pool = (
        tuple(payload.candidate_pool)
        if payload.candidate_pool is not None
        else load_seed_students()
    )

    baseline_ranked = rank_all_candidates(payload.anchor, pool, payload.requested_mode)
    baseline_top = evaluate_discovery_matches(payload.anchor, pool, payload.requested_mode)
    baseline_rank_idx = {item.candidate.id: idx for idx, item in enumerate(baseline_ranked)}
    baseline_top_ids = {item.candidate.id for item in baseline_top.matches}

    shifted_anchor = _apply_modifications(payload)
    shifted_ranked = rank_all_candidates(shifted_anchor, pool, payload.requested_mode)
    shifted_top = evaluate_discovery_matches(shifted_anchor, pool, payload.requested_mode)
    shifted_rank_idx = {item.candidate.id: idx for idx, item in enumerate(shifted_ranked)}
    shifted_top_ids = {item.candidate.id for item in shifted_top.matches}

    diffs: list[WhatIfDiffItem] = []
    seen_ids: set[str] = set()

    for match in shifted_top.matches:
        cid = match.candidate.id
        seen_ids.add(cid)
        old_pos = baseline_rank_idx.get(cid)
        new_pos = shifted_rank_idx.get(cid)
        top_ev = (
            match.card.complementary_dynamics[0]
            if match.card.complementary_dynamics
            else match.card.practical_readiness[0]
            if match.card.practical_readiness
            else match.card.shared_ground[0]
            if match.card.shared_ground
            else None
        )

        if cid not in baseline_top_ids:
            movement = "entered_top3"
            prefix = f"{match.candidate.display_name} entered your top three"
        elif old_pos is not None and new_pos is not None and new_pos < old_pos:
            movement = "moved_up"
            prefix = f"{match.candidate.display_name} moved up"
        elif old_pos is not None and new_pos is not None and new_pos > old_pos:
            movement = "moved_down"
            prefix = f"{match.candidate.display_name} adjusted cleanly"
        else:
            movement = "unchanged"
            prefix = f"{match.candidate.display_name} stays steady"

        detail = top_ev.claim if top_ev is not None else match.card.why_might_connect
        diffs.append(
            WhatIfDiffItem(
                candidate_id=cid,
                display_name=match.candidate.display_name,
                movement=movement,
                reason=f"{prefix}: {detail}",
                evidence_ref=top_ev.from_answers if top_ev is not None else None,
            )
        )

    for prev in baseline_top.matches:
        if prev.candidate.id not in seen_ids and prev.candidate.id not in shifted_top_ids:
            diffs.append(
                WhatIfDiffItem(
                    candidate_id=prev.candidate.id,
                    display_name=prev.candidate.display_name,
                    movement="left_top3",
                    reason=(
                        f"{prev.candidate.display_name} stepped outside the top three "
                        "under your updated preferences."
                    ),
                    evidence_ref=None,
                )
            )

    return WhatIfResponse(result=to_match_response(shifted_top), diffs=diffs)
