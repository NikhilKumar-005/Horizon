from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from schemas.matching import (
    DiscoveryEvaluationResult,
    EngineStageName,
    EvidenceItem,
    EvidenceSourceRef,
    MatchExplanationCard,
    QualitativeStageStatus,
    RankedMatchResult,
    StageDiagnostics,
)
from schemas.signals import (
    DimensionAggregate,
    FollowUpRequest,
    MaturityMarkerSummary,
    QualitativeBand,
    ReasoningOutcome,
    ScenarioAnswerInput,
    Signal,
    SignalDimension,
    SignalOverride,
)
from schemas.student import LookingForMode, OrbSignature, StudentProfile

ENGINE_LABEL = "Python rule-based signal engine v1"


class HealthResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    status: Literal["ok"]
    engine: str = ENGINE_LABEL
    spacy_model: str = Field(alias="spacyModel")
    similarity_provider: str = Field(alias="similarityProvider")
    warm: bool = True


class TextAnswerInput(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    answer_id: str = Field(min_length=1, max_length=64, alias="answerId")
    text: str = Field(min_length=1, max_length=1500)


class AnalyzeRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    profile: StudentProfile | None = None
    text_answers: list[TextAnswerInput] = Field(
        default_factory=list, max_length=32, alias="textAnswers"
    )
    scenario_answers: list[ScenarioAnswerInput] = Field(
        default_factory=list, max_length=24, alias="scenarioAnswers"
    )
    overrides: list[SignalOverride] = Field(default_factory=list, max_length=10)


class AnalyzeResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    engine_label: str = Field(default=ENGINE_LABEL, alias="engineLabel")
    crisis_triggered: bool = Field(alias="crisisTriggered")
    dimensions: dict[SignalDimension, DimensionAggregate]
    maturity_markers: list[MaturityMarkerSummary] = Field(alias="maturityMarkers")
    stance_reasoning_outcomes: dict[str, ReasoningOutcome] = Field(alias="stanceReasoningOutcomes")
    follow_ups: list[FollowUpRequest] = Field(alias="followUps")
    evidence_level: Literal["Emerging", "Solid", "Strong"] = Field(alias="evidenceLevel")
    confidence_band: QualitativeBand = Field(alias="confidenceBand")
    distinct_substantive_answers: int = Field(alias="distinctSubstantiveAnswers")
    established_count: int = Field(alias="establishedCount")
    signals: list[Signal]


class PublicStageDiagnostics(BaseModel):
    """Score-free public view of a single matching stage."""

    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    stage: EngineStageName
    label: str
    status: QualitativeStageStatus
    band: QualitativeBand
    dot_level: Literal[0, 1, 2, 3, 4] = Field(alias="dotLevel")
    summary: str
    evidence_count: int = Field(alias="evidenceCount", ge=0)
    evidence: list[EvidenceItem]


class PublicMatchResult(BaseModel):
    """Score-free match entry exposed to the frontend (zero rank floats or scores)."""

    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    candidate: StudentProfile
    card: MatchExplanationCard
    stages: list[PublicStageDiagnostics]


class MatchRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    anchor: StudentProfile
    requested_mode: LookingForMode | Literal["all"] = Field(default="all", alias="requestedMode")
    candidate_pool: list[StudentProfile] | None = Field(
        default=None, max_length=64, alias="candidatePool"
    )


class MatchResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    engine_label: str = Field(default=ENGINE_LABEL, alias="engineLabel")
    insufficient_evidence: bool = Field(alias="insufficientEvidence")
    user_confidence_tier: Literal["Emerging", "Solid", "Strong"] = Field(
        alias="userConfidenceTier"
    )
    missing_prompts: list[str] = Field(alias="missingPrompts")
    gentle_notice: str | None = Field(default=None, alias="gentleNotice")
    matches: list[PublicMatchResult]
    evaluated_count: int = Field(alias="evaluatedCount", ge=0)


class WhatIfModifications(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    coping_style: str | None = Field(default=None, max_length=500, alias="copingStyle")
    communication_style: str | None = Field(
        default=None, max_length=500, alias="communicationStyle"
    )
    conflict_style: str | None = Field(default=None, max_length=500, alias="conflictStyle")
    goals: list[str] | None = Field(default=None, max_length=12)
    looking_for: list[LookingForMode] | None = Field(default=None, alias="lookingFor")
    scenario_answers: list[ScenarioAnswerInput] | None = Field(
        default=None, max_length=24, alias="scenarioAnswers"
    )
    clear_stress_comm_insights: bool = Field(default=False, alias="clearStressCommInsights")


class WhatIfDiffItem(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    candidate_id: str = Field(alias="candidateId")
    display_name: str = Field(alias="displayName")
    movement: Literal["moved_up", "moved_down", "entered_top3", "left_top3", "unchanged"]
    reason: str
    evidence_ref: EvidenceSourceRef | None = Field(default=None, alias="evidenceRef")


class WhatIfRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    anchor: StudentProfile
    modifications: WhatIfModifications
    requested_mode: LookingForMode | Literal["all"] = Field(default="all", alias="requestedMode")
    candidate_pool: list[StudentProfile] | None = Field(
        default=None, max_length=64, alias="candidatePool"
    )


class WhatIfResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    engine_label: str = Field(default=ENGINE_LABEL, alias="engineLabel")
    result: MatchResponse
    diffs: list[WhatIfDiffItem]


class DemoPersonaSummary(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    id: str
    display_name: str = Field(alias="displayName")
    email: str
    program: str
    year: str
    persona_tagline: str | None = Field(default=None, alias="personaTagline")
    looking_for: list[LookingForMode] = Field(alias="lookingFor")
    orb_signature: OrbSignature = Field(alias="orbSignature")
    answered_count: int = Field(alias="answeredCount", ge=0)
    evidence_tier: Literal["Emerging", "Solid", "Strong"] = Field(alias="evidenceTier")


class DemoPersonasResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    university: str
    personas: list[DemoPersonaSummary]


def to_public_stage(stage: StageDiagnostics) -> PublicStageDiagnostics:
    return PublicStageDiagnostics(
        stage=stage.stage,
        label=stage.label,
        status=stage.status,
        band=stage.band,
        dot_level=stage.dot_level,
        summary=stage.summary,
        evidence_count=stage.evidence_count,
        evidence=list(stage.evidence),
    )


def to_public_match(match: RankedMatchResult) -> PublicMatchResult:
    return PublicMatchResult(
        candidate=match.candidate,
        card=match.card,
        stages=[to_public_stage(s) for s in match.stages],
    )


def to_match_response(res: DiscoveryEvaluationResult) -> MatchResponse:
    return MatchResponse(
        insufficient_evidence=res.insufficient_evidence,
        user_confidence_tier=res.user_confidence_tier,
        missing_prompts=list(res.missing_prompts),
        gentle_notice=res.gentle_notice,
        matches=[to_public_match(m) for m in res.matches],
        evaluated_count=res.evaluated_count,
    )
