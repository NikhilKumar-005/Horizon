from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from schemas.signals import SignalDimension

EvalCategory = Literal[
    "standard-english",
    "negation-trap",
    "past-vs-present",
    "conditional",
    "plain-short",
    "dramatic-long",
    "typo-slang",
    "ambiguous-unknown",
    "crisis-safety",
]


class EvalLabel(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    dimension: SignalDimension
    value: str
    expected_span: str | None = Field(default=None, alias="expectedSpan")


class EvalItem(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    id: str
    category: EvalCategory
    text: str
    pair_group_id: str | None = Field(default=None, alias="pairGroupId")
    labeller_a: tuple[EvalLabel, ...] = Field(alias="labellerA")
    labeller_b: tuple[EvalLabel, ...] = Field(alias="labellerB")
    consensus: tuple[EvalLabel, ...]
    expected_crisis: bool = Field(default=False, alias="expectedCrisis")
    disagreement_note: str | None = Field(default=None, alias="disagreementNote")


class EvalDatasetFile(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    version: str
    language_scope: str = Field(alias="languageScope")
    items: tuple[EvalItem, ...]


class DimensionAgreementStat(BaseModel):
    dimension: SignalDimension
    item_count: int
    exact_agreement_count: int
    agreement_rate: float
    kappa: float


class DisagreementCase(BaseModel):
    id: str
    text: str
    labeller_a: tuple[EvalLabel, ...]
    labeller_b: tuple[EvalLabel, ...]
    note: str


class InterLabellerReport(BaseModel):
    total_items: int
    exact_primary_agreements: int
    overall_agreement_rate: float
    overall_kappa: float
    by_dimension: tuple[DimensionAgreementStat, ...]
    disagreements: tuple[DisagreementCase, ...]
