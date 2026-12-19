from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

SignalDimension = Literal[
    "coping",
    "communication",
    "conflict",
    "orientation",
    "reasoning",
    "maturity",
]

QualitativeBand = Literal["strong", "moderate", "weak", "insufficient"]
SignalStrength = Literal["weak", "moderate", "strong"]
SignalStatus = Literal["established", "emerging", "mixed", "unknown"]

CopingSignalValue = Literal[
    "alone-first",
    "talk-it-through",
    "action-first",
    "distraction",
    "planning",
    "seeks-support-later",
]

CommunicationSignalValue = Literal[
    "direct",
    "gentle",
    "detailed",
    "brief",
    "written-first",
    "in-person-first",
]

ConflictSignalValue = Literal[
    "confront-early",
    "cool-off-then-talk",
    "avoid",
    "mediate",
    "compromise",
]

OrientationSignalValue = Literal["planning", "adapting", "mixed"]

ReasoningSignalValue = Literal[
    "fairness",
    "harmony",
    "efficiency",
    "autonomy",
    "loyalty",
    "growth",
    "security",
    "honesty",
    "curiosity",
    "duty",
    "other",
]

ReasoningOutcome = Literal[
    "fairness",
    "harmony",
    "efficiency",
    "autonomy",
    "loyalty",
    "growth",
    "security",
    "honesty",
    "curiosity",
    "duty",
    "other",
    "multiple-or-unclear",
]

MaturitySignalValue = Literal[
    "perspective-taking",
    "ownership",
    "repair-after-conflict",
    "boundary-setting",
    "asking-for-help",
    "tolerance-of-disagreement",
]

AnySignalValue = (
    CopingSignalValue
    | CommunicationSignalValue
    | ConflictSignalValue
    | OrientationSignalValue
    | ReasoningSignalValue
    | MaturitySignalValue
)

CollaborationRoleTag = Literal["coordinator", "builder", "mediator", "explorer"]
SignalSource = Literal["scenario", "text", "mbti-prior"]


class Signal(BaseModel):
    """Single extracted or mapped signal grounded by verbatim text offsets."""

    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    dimension: SignalDimension
    value: AnySignalValue
    strength: SignalStrength
    quote: str
    start: int = Field(ge=0)
    end: int = Field(ge=0)
    rule_id: str = Field(alias="ruleId")
    answer_id: str = Field(alias="answerId")
    source: SignalSource = "text"
    context_dependent: bool = Field(default=False, alias="contextDependent")
    present: bool | None = None


class ScenarioAnswerInput(BaseModel):
    """Answer to one structured situational-judgment scenario."""

    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    scenario_id: str = Field(alias="scenarioId")
    option_id: Literal["a", "b", "c", "d"] = Field(alias="optionId")
    why_text: str | None = Field(default=None, max_length=1500, alias="whyText")


class SignalOverride(BaseModel):
    """User-confirmed resolution that wins over contradictory inferred signals."""

    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    dimension: SignalDimension
    confirmed_value: AnySignalValue = Field(alias="confirmedValue")
    note: str | None = Field(default=None, max_length=400)


class FollowUpRequest(BaseModel):
    """Plain-language prompt returned to the Guide when answers contradict."""

    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    dimension: SignalDimension
    conflicting_values: tuple[str, str] = Field(alias="conflictingValues")
    evidence_quotes: tuple[str, str] = Field(alias="evidenceQuotes")
    prompt: str


class DimensionAggregate(BaseModel):
    """Merged status and grounded evidence for one behavioural dimension."""

    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    dimension: SignalDimension
    status: SignalStatus
    primary_value: AnySignalValue | None = Field(default=None, alias="primaryValue")
    candidate_values: tuple[AnySignalValue, ...] = Field(default=(), alias="candidateValues")
    distinct_answer_ids: int = Field(alias="distinctAnswerIds", ge=0)
    user_confirmed: bool = Field(default=False, alias="userConfirmed")
    evidence: tuple[Signal, ...] = ()


class MaturityMarkerSummary(BaseModel):
    """Observable behavioural maturity marker backed by verbatim quotes."""

    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    marker: MaturitySignalValue
    present: bool
    distinct_answer_ids: int = Field(alias="distinctAnswerIds", ge=0)
    evidence: tuple[Signal, ...] = ()


class ProfileSignalAggregation(BaseModel):
    """Complete deterministic signal state for a student profile."""

    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    crisis_triggered: bool = Field(default=False, alias="crisisTriggered")
    dimensions: dict[SignalDimension, DimensionAggregate]
    maturity_markers: tuple[MaturityMarkerSummary, ...] = Field(
        default=(), alias="maturityMarkers"
    )
    stance_reasoning_outcomes: dict[str, ReasoningOutcome] = Field(
        default_factory=dict, alias="stanceReasoningOutcomes"
    )
    follow_ups: tuple[FollowUpRequest, ...] = Field(default=(), alias="followUps")
    evidence_level: Literal["Emerging", "Solid", "Strong"] = Field(alias="evidenceLevel")
    confidence_band: QualitativeBand = Field(alias="confidenceBand")
    distinct_substantive_answers: int = Field(alias="distinctSubstantiveAnswers", ge=0)
    established_count: int = Field(alias="establishedCount", ge=0)
    all_signals: tuple[Signal, ...] = Field(default=(), alias="allSignals")

