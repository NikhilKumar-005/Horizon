import json
from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from schemas.signals import AnySignalValue, CollaborationRoleTag, Signal, SignalDimension

_SCENARIOS_PATH = Path(__file__).resolve().parents[2] / "data" / "instruments" / "scenarios.json"


class MappedSignalSpec(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    dimension: SignalDimension
    value: AnySignalValue


class OptionSignalMap(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    primary: MappedSignalSpec
    secondary: MappedSignalSpec | None = None
    collaboration_role: CollaborationRoleTag | None = Field(default=None, alias="collaborationRole")
    rationale: str


class ScenarioOption(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    id: Literal["a", "b", "c", "d"]
    label: str
    signal_map: OptionSignalMap = Field(alias="signalMap")


class SituationalScenario(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    id: str
    topic: str
    title: str
    prompt: str
    optional_why_prompt: str = Field(alias="optionalWhyPrompt")
    options: tuple[ScenarioOption, ScenarioOption, ScenarioOption, ScenarioOption]


class ScenariosFile(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    version: str
    scenarios: tuple[SituationalScenario, ...]


@lru_cache(maxsize=1)
def load_scenarios() -> tuple[SituationalScenario, ...]:
    raw = json.loads(_SCENARIOS_PATH.read_text(encoding="utf-8"))
    parsed = ScenariosFile.model_validate(raw)
    return parsed.scenarios


def get_scenario_by_id(scenario_id: str) -> SituationalScenario | None:
    return next((item for item in load_scenarios() if item.id == scenario_id), None)


def map_scenario_answer_to_signals(
    scenario_id: str,
    option_id: Literal["a", "b", "c", "d"],
    answer_id: str | None = None,
) -> list[Signal]:
    scenario = get_scenario_by_id(scenario_id)
    if scenario is None:
        return []
    option = next((opt for opt in scenario.options if opt.id == option_id), None)
    if option is None:
        return []

    resolved_answer_id = answer_id or f"scenario:{scenario_id}"
    quote = option.label
    end = len(quote)
    base_rule_id = f"scenario:{scenario_id}:{option_id}"
    mapping = option.signal_map

    emitted: list[Signal] = [
        Signal(
            dimension=mapping.primary.dimension,
            value=mapping.primary.value,
            strength="strong",
            quote=quote,
            start=0,
            end=end,
            rule_id=f"{base_rule_id}:primary",
            answer_id=resolved_answer_id,
            source="scenario",
            present=True if mapping.primary.dimension == "maturity" else None,
        )
    ]

    if mapping.secondary is not None:
        emitted.append(
            Signal(
                dimension=mapping.secondary.dimension,
                value=mapping.secondary.value,
                strength="moderate",
                quote=quote,
                start=0,
                end=end,
                rule_id=f"{base_rule_id}:secondary",
                answer_id=resolved_answer_id,
                source="scenario",
                present=True if mapping.secondary.dimension == "maturity" else None,
            )
        )

    return emitted


def get_collaboration_role_for_answer(
    scenario_id: str,
    option_id: Literal["a", "b", "c", "d"],
) -> CollaborationRoleTag | None:
    scenario = get_scenario_by_id(scenario_id)
    if scenario is None:
        return None
    option = next((opt for opt in scenario.options if opt.id == option_id), None)
    return option.signal_map.collaboration_role if option is not None else None
