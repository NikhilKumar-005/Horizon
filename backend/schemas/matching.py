from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from schemas.signals import QualitativeBand
from schemas.student import InsightVisibility, StudentProfile

EngineStageName = Literal[
    "constraints",
    "sharedGround",
    "philosophicalAlignment",
    "complementaryDynamics",
    "practicalFit",
    "confidence",
]

QualitativeStageStatus = Literal[
    "Passed",
    "Filtered",
    "Strong",
    "Solid",
    "Emerging",
    "Not enough evidence",
]

MatchArchetype = Literal["shared_ground", "complementary", "practical"]

EvidenceSection = Literal[
    "sharedGround",
    "alignedPerspectives",
    "complementaryDynamics",
    "practicalReadiness",
    "differences",
]


class EvidenceSourceRef(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    anchor_field: str = Field(alias="anchorField")
    anchor_quote: str = Field(alias="anchorQuote")
    anchor_visibility: InsightVisibility | None = Field(default=None, alias="anchorVisibility")
    candidate_field: str = Field(alias="candidateField")
    candidate_quote: str = Field(alias="candidateQuote")
    candidate_visibility: InsightVisibility | None = Field(
        default=None, alias="candidateVisibility"
    )


class EvidenceItem(BaseModel):
    """Grounded explanation unit linked directly to both profiles' actual answers."""

    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    id: str
    stage: EngineStageName
    section: EvidenceSection
    claim_type: str = Field(default="signal-overlap", alias="claimType")
    kind: Literal["positive", "difference", "practical"]
    band: QualitativeBand = "moderate"
    claim: str
    from_answers: EvidenceSourceRef = Field(alias="fromAnswers")


class ConversationStarterItem(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    id: str
    prompt: str
    from_answers: EvidenceSourceRef = Field(alias="fromAnswers")


class StageDiagnostics(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    stage: EngineStageName
    label: str
    status: QualitativeStageStatus
    band: QualitativeBand = "moderate"
    dot_level: Literal[0, 1, 2, 3, 4] = Field(alias="dotLevel")
    summary: str
    evidence_count: int = Field(alias="evidenceCount", ge=0)
    internal_score: float = Field(alias="internalScore")
    evidence: tuple[EvidenceItem, ...] = ()


class MatchExplanationCard(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    headline: str
    why_might_connect: str = Field(alias="whyMightConnect")
    lead_archetype: MatchArchetype = Field(alias="leadArchetype")
    evidence_tier_label: Literal["Emerging", "Solid", "Strong"] = Field(alias="evidenceTierLabel")
    shared_ground: tuple[EvidenceItem, ...] = Field(alias="sharedGround")
    aligned_perspectives: tuple[EvidenceItem, ...] = Field(alias="alignedPerspectives")
    complementary_dynamics: tuple[EvidenceItem, ...] = Field(alias="complementaryDynamics")
    differences_to_notice: tuple[EvidenceItem, ...] = Field(alias="differencesToNotice")
    practical_readiness: tuple[EvidenceItem, ...] = Field(alias="practicalReadiness")
    conversation_starters: tuple[ConversationStarterItem, ...] = Field(alias="conversationStarters")


class RankedMatchResult(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    candidate: StudentProfile
    card: MatchExplanationCard
    stages: tuple[StageDiagnostics, ...]
    internal_rank_composite: float = Field(alias="internalRankComposite")


class DiscoveryEvaluationResult(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    insufficient_evidence: bool = Field(alias="insufficientEvidence")
    user_confidence_tier: Literal["Emerging", "Solid", "Strong"] = Field(
        alias="userConfidenceTier"
    )
    missing_prompts: tuple[str, ...] = Field(alias="missingPrompts")
    gentle_notice: str | None = Field(default=None, alias="gentleNotice")
    matches: tuple[RankedMatchResult, ...] = ()
    evaluated_count: int = Field(default=0, alias="evaluatedCount")
