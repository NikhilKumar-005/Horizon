from data.seed_loader import get_login_personas
from engine.confidence import assess_anchor_confidence
from fastapi import APIRouter
from schemas.api import DemoPersonasResponse, DemoPersonaSummary

router = APIRouter(prefix="/v1/demo", tags=["demo"])


@router.get("/personas", response_model=DemoPersonasResponse, response_model_by_alias=True)
async def get_demo_personas() -> DemoPersonasResponse:
    personas = get_login_personas()
    summaries = [
        DemoPersonaSummary(
            id=person.id,
            display_name=person.display_name,
            email=person.email,
            program=person.program,
            year=person.year,
            persona_tagline=person.persona_tagline,
            looking_for=person.looking_for,
            orb_signature=person.orb_signature,
            answered_count=person.answered_count,
            evidence_tier=assess_anchor_confidence(person).tier,
        )
        for person in personas
    ]
    university = personas[0].university if personas else "Horizon Demo University"
    return DemoPersonasResponse(university=university, personas=summaries)
