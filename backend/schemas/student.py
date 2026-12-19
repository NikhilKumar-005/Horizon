from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from schemas.signals import ScenarioAnswerInput

LookingForMode = Literal["friend", "study", "project", "conversation"]
MbtiDimension = Literal["EI", "SN", "TF", "JP"]
MbtiPole = Literal["E", "I", "S", "N", "T", "F", "J", "P", "X"]
MbtiClarity = Literal["Slight", "Moderate", "Clear"]
InsightTheme = Literal[
    "Values",
    "Communication",
    "Under stress",
    "Disagreement",
    "Goals",
    "Growth",
    "What I want from connections",
]
InsightVisibility = Literal["matching_only", "quotable"]
StancePosition = Literal["agree", "disagree", "mixed"]


class OrbSignature(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    warm_hex: str = Field(alias="warmHex")
    cool_hex: str = Field(alias="coolHex")
    facetedness: float
    energy: float


class MbtiDimensionResult(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    pole: MbtiPole
    lean: float
    clarity: MbtiClarity
    user_disputed: bool | None = Field(default=None, alias="userDisputed")


class MbtiContextNote(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    question_id: str = Field(alias="questionId")
    prompt: str
    note: str


class MbtiAssessmentProfile(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    mode: Literal["quick", "full"]
    dims: dict[MbtiDimension, MbtiDimensionResult]
    disputed: list[MbtiDimension]
    context_notes: list[MbtiContextNote] = Field(alias="contextNotes")
    soft_letters: str = Field(alias="softLetters")


class StudentInsight(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    id: str
    theme: InsightTheme
    interpretation: str
    quote: str
    user_confirmed: bool = Field(alias="userConfirmed")
    visibility: InsightVisibility
    edited: bool | None = None


class StudentStance(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    statement_id: str = Field(alias="statementId")
    statement: str
    position: StancePosition
    reasoning: str
    visibility: InsightVisibility


class StudentProfile(BaseModel):
    """Sanitized campus profile schema: intentionally excludes gender and photo fields."""

    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    id: str
    display_name: str = Field(alias="displayName", min_length=1, max_length=120)
    email: str = Field(max_length=180)
    university: str = "Horizon Demo University"
    program: str = Field(max_length=140)
    year: str = Field(max_length=40)
    mbti: str = Field(max_length=8)
    mbti_profile: MbtiAssessmentProfile | None = Field(default=None, alias="mbtiProfile")
    insights: list[StudentInsight] | None = None
    stances: list[StudentStance] | None = None
    depth: int | None = None
    guide_highlights: list[str] | None = Field(default=None, alias="guideHighlights")
    interests: list[str]
    goals: list[str]
    values: list[str]
    communication_style: str = Field(alias="communicationStyle")
    coping_style: str = Field(alias="copingStyle")
    conflict_style: str = Field(alias="conflictStyle")
    strengths: list[str]
    growth_areas: list[str] = Field(alias="growthAreas")
    looking_for: list[LookingForMode] = Field(alias="lookingFor")
    life_story: str = Field(alias="lifeStory")
    answered_count: int = Field(alias="answeredCount", ge=0)
    availability_windows: list[str] = Field(alias="availabilityWindows")
    is_login_persona: bool | None = Field(default=None, alias="isLoginPersona")
    persona_tagline: str | None = Field(default=None, alias="personaTagline")
    orb_signature: OrbSignature = Field(alias="orbSignature")
    scenario_answers: list[ScenarioAnswerInput] | None = Field(
        default=None, alias="scenarioAnswers"
    )
