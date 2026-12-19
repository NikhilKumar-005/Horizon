from engine.signals.aggregate import aggregate_signals
from engine.signals.extract import extract_signals_batch
from engine.signals.profile_signals import aggregate_profile_signals
from engine.signals.scenarios import map_scenario_answer_to_signals
from fastapi import APIRouter
from schemas.api import AnalyzeRequest, AnalyzeResponse
from schemas.signals import ProfileSignalAggregation, Signal

router = APIRouter(prefix="/v1", tags=["analyze"])


@router.post("/analyze", response_model=AnalyzeResponse, response_model_by_alias=True)
async def post_analyze(payload: AnalyzeRequest) -> AnalyzeResponse:
    if payload.profile is not None:
        agg: ProfileSignalAggregation = aggregate_profile_signals(
            payload.profile,
            extra_scenarios=tuple(payload.scenario_answers),
            overrides=tuple(payload.overrides),
        )
        return AnalyzeResponse(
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
        )

    collected: list[Signal] = []
    batch_items: list[tuple[str, str]] = []
    for idx, sc in enumerate(payload.scenario_answers):
        ans_id = f"scenario:{sc.scenario_id}:{idx}"
        collected.extend(
            map_scenario_answer_to_signals(sc.scenario_id, sc.option_id, answer_id=ans_id)
        )
        if sc.why_text and sc.why_text.strip():
            batch_items.append((sc.why_text, f"{ans_id}:why"))

    for txt in payload.text_answers:
        batch_items.append((txt.text, txt.answer_id))

    for res in extract_signals_batch(batch_items):
        if res.crisis_triggered:
            return AnalyzeResponse(
                crisis_triggered=True,
                dimensions={},
                maturity_markers=[],
                stance_reasoning_outcomes={},
                follow_ups=[],
                evidence_level="Emerging",
                confidence_band="insufficient",
                distinct_substantive_answers=0,
                established_count=0,
                signals=[],
            )
        collected.extend(res.signals)

    (
        dimensions,
        maturity_markers,
        follow_ups,
        evidence_level,
        confidence_band,
        distinct_substantive,
        established_count,
    ) = aggregate_signals(collected, overrides=tuple(payload.overrides))

    return AnalyzeResponse(
        crisis_triggered=False,
        dimensions=dimensions,
        maturity_markers=list(maturity_markers),
        stance_reasoning_outcomes={},
        follow_ups=list(follow_ups),
        evidence_level=evidence_level,
        confidence_band=confidence_band,
        distinct_substantive_answers=distinct_substantive,
        established_count=established_count,
        signals=collected,
    )
