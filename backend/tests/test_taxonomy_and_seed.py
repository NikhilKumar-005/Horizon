import pytest
from data.seed_loader import get_login_personas, load_seed_students
from engine.signals.scenarios import (
    get_collaboration_role_for_answer,
    load_scenarios,
    map_scenario_answer_to_signals,
)
from engine.signals.similarity_provider import DEFAULT_RULE_PROVIDER, SimilarityProvider
from engine.signals.taxonomy import (
    ALL_SIGNAL_DIMENSIONS,
    REASONING_UNCLEAR_NOTE,
    SIGNAL_TAXONOMY,
    get_signal_definition,
    is_valid_signal_value,
    list_dimension_values,
)
from pydantic import ValidationError
from schemas.student import StudentProfile


def test_taxonomy_has_all_six_dimensions_and_documented_entries() -> None:
    expected: dict[str, set[str]] = {
        "coping": {
            "alone-first",
            "talk-it-through",
            "action-first",
            "distraction",
            "planning",
            "seeks-support-later",
        },
        "communication": {
            "direct",
            "gentle",
            "detailed",
            "brief",
            "written-first",
            "in-person-first",
        },
        "conflict": {
            "confront-early",
            "cool-off-then-talk",
            "avoid",
            "mediate",
            "compromise",
        },
        "orientation": {"planning", "adapting", "mixed"},
        "reasoning": {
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
        },
        "maturity": {
            "perspective-taking",
            "ownership",
            "repair-after-conflict",
            "boundary-setting",
            "asking-for-help",
            "tolerance-of-disagreement",
        },
    }

    assert set(ALL_SIGNAL_DIMENSIONS) == set(expected.keys())
    assert "multiple-or-unclear" in REASONING_UNCLEAR_NOTE

    for dimension in ALL_SIGNAL_DIMENSIONS:
        assert set(SIGNAL_TAXONOMY[dimension].keys()) == expected[dimension]
        for entry in list_dimension_values(dimension):
            assert entry.dimension == dimension
            assert "\n" not in entry.definition
            assert "%" not in entry.definition
            assert len(entry.examples) == 3
            assert all("%" not in sentence for sentence in entry.examples)
            assert get_signal_definition(dimension, entry.value) == entry


def test_scenarios_json_maps_all_options_without_nlp() -> None:
    scenarios = load_scenarios()
    assert len(scenarios) == 12

    topics = {item.topic for item in scenarios}
    assert topics == {
        "coping-under-stress",
        "communication-hard-moments",
        "conflict-approach",
        "planning-vs-adapting",
        "decision-basis",
        "feedback-style",
        "collaboration-role",
        "group-work-expectations",
    }

    roles_seen: set[str] = set()
    for scenario in scenarios:
        assert len(scenario.options) == 4
        assert "optional" in scenario.optional_why_prompt.lower()
        assert "%" not in scenario.prompt

        for option in scenario.options:
            assert "%" not in option.label
            mapping = option.signal_map
            assert is_valid_signal_value(mapping.primary.dimension, mapping.primary.value)
            if mapping.secondary is not None:
                assert is_valid_signal_value(mapping.secondary.dimension, mapping.secondary.value)
            role = get_collaboration_role_for_answer(scenario.id, option.id)
            if role is not None:
                roles_seen.add(role)

            signals = map_scenario_answer_to_signals(scenario.id, option.id)
            assert len(signals) >= 1
            assert signals[0].quote == option.label
            assert signals[0].start == 0
            assert signals[0].end == len(option.label)
            assert signals[0].strength == "strong"
            assert signals[0].source == "scenario"

    assert roles_seen == {"coordinator", "builder", "mediator", "explorer"}


def test_seed_students_json_loads_cleanly_and_blocks_gender_or_photo() -> None:
    students = load_seed_students()
    assert len(students) == 31

    personas = get_login_personas()
    assert {persona.id for persona in personas} == {
        "aarav",
        "meera",
        "kabir",
        "zoya",
        "rohan",
        "sam",
    }

    sample_dict = students[0].model_dump(by_alias=True, exclude_none=True)
    with pytest.raises(ValidationError):
        StudentProfile.model_validate({**sample_dict, "gender": "unspecified"})
    with pytest.raises(ValidationError):
        StudentProfile.model_validate({**sample_dict, "photo": "https://example.com/a.jpg"})


def test_rule_similarity_provider_satisfies_protocol() -> None:
    assert isinstance(DEFAULT_RULE_PROVIDER, SimilarityProvider)
    res = DEFAULT_RULE_PROVIDER.compare_texts(
        "Building machine learning systems with distributed pipelines",
        "Distributed systems research and machine learning interpretability",
    )
    assert res.provider_id == "rule-lexical-v1"
    assert "machine" in res.shared_concepts
    assert res.band in {"strong", "moderate"}

    empty = DEFAULT_RULE_PROVIDER.compare_concepts([], ["robotics"])
    assert empty.band == "insufficient"
