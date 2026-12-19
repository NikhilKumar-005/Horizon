from data.seed_loader import load_seed_students
from engine.ranking import evaluate_discovery_matches
from fastapi import APIRouter
from schemas.api import MatchRequest, MatchResponse, to_match_response

router = APIRouter(prefix="/v1", tags=["match"])


@router.post("/match", response_model=MatchResponse, response_model_by_alias=True)
async def post_match(payload: MatchRequest) -> MatchResponse:
    pool = (
        tuple(payload.candidate_pool)
        if payload.candidate_pool is not None
        else load_seed_students()
    )
    result = evaluate_discovery_matches(
        anchor=payload.anchor,
        pool=pool,
        requested_mode=payload.requested_mode,
    )
    return to_match_response(result)
