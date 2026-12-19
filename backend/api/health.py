from engine.signals.similarity_provider import DEFAULT_RULE_PROVIDER
from fastapi import APIRouter
from schemas.api import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse, response_model_by_alias=True)
async def get_health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        spacy_model="en_core_web_sm",
        similarity_provider=DEFAULT_RULE_PROVIDER.provider_id,
        warm=True,
    )
