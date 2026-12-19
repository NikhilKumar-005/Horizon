from data.seed_loader import load_seed_students
from engine.signals.aggregate import aggregate_signals
from engine.signals.extract import extract_signals
from engine.signals.profile_signals import aggregate_profile_signals
from engine.signals.scenarios import map_scenario_answer_to_signals
from schemas.signals import ScenarioAnswerInput, SignalOverride
from schemas.student import StudentProfile


def _get_student(student_id: str) -> StudentProfile:
    return next(s for s in load_seed_students() if s.id == student_id)


def test_corroboration_requires_two_independent_answers_not_word_count() -> None:
    single_long_answer = extract_signals(
        "Honestly I need quiet solitude first and I take a solo walk before talking to peers, "
        "because whenever academic stress explodes I prefer sitting alone first for a long time.",
        answer_id="ans-only-one",
    )
    dims, _, _, level, band, distinct, established = aggregate_signals(
        list(single_long_answer.signals)
    )
    assert dims["coping"].status == "emerging"
    assert distinct == 1
    assert established == 0
    assert level == "Emerging"
    assert band == "insufficient"

    two_short_answers = [
        *extract_signals("Sit alone first.", answer_id="ans-1").signals,
        *map_scenario_answer_to_signals("sc-01", "a", answer_id="ans-2"),
    ]
    dims2, _, _, _, _, distinct2, established2 = aggregate_signals(two_short_answers)
    assert dims2["coping"].status == "established"
    assert dims2["coping"].primary_value == "alone-first"
    assert distinct2 == 2
    assert established2 == 1


def test_contradiction_triggers_mixed_status_and_plain_follow_up_until_overridden() -> None:
    signals = [
        *map_scenario_answer_to_signals("sc-01", "a", answer_id="scenario:sc-01"),  # alone-first
        *extract_signals(
            "Usually I call a close friend to talk things through when rattled.",
            answer_id="insight:stress",
        ).signals,
    ]
    dims, _, follow_ups, _, _, _, _ = aggregate_signals(signals)
    assert dims["coping"].status == "mixed"
    assert len(follow_ups) == 1
    assert follow_ups[0].dimension == "coping"
    assert set(follow_ups[0].conflicting_values) == {"alone-first", "talk-it-through"}
    assert "%" not in follow_ups[0].prompt
    assert "vector" not in follow_ups[0].prompt.lower()

    resolved_dims, _, resolved_follow, _, _, _, _ = aggregate_signals(
        signals,
        overrides=(SignalOverride(dimension="coping", confirmed_value="alone-first"),),
    )
    assert resolved_dims["coping"].status == "established"
    assert resolved_dims["coping"].primary_value == "alone-first"
    assert resolved_dims["coping"].user_confirmed is True
    assert resolved_follow == ()


def test_disputed_mbti_axes_are_excluded_and_mbti_alone_stays_insufficient() -> None:
    sam = _get_student("sam")
    agg = aggregate_profile_signals(sam)
    assert agg.crisis_triggered is False
    assert agg.evidence_level == "Emerging"
    assert agg.confidence_band == "insufficient"

    aarav = _get_student("aarav")
    aarav_mut = aarav.model_copy(deep=True)
    assert aarav_mut.mbti_profile is not None
    aarav_mut.mbti_profile.disputed = ["EI", "TF", "JP"]
    aarav_agg = aggregate_profile_signals(aarav_mut)
    assert all(sig.source != "mbti-prior" for sig in aarav_agg.all_signals)


def test_enriched_student_scenarios_and_notes_upgrade_evidence_level() -> None:
    sam = _get_student("sam")
    enriched = sam.model_copy(
        update={
            "coping_style": "I sit alone first to clear my head.",
            "communication_style": "Please tell me straight; direct feedback helps me most.",
            "conflict_style": "When friction hits I bring it up early instead of stewing.",
            "life_story": (
                "I schedule my whole study block on Sunday, and after arguments I apologized "
                "later when my mistake slowed us down."
            ),
            "scenario_answers": [
                ScenarioAnswerInput(scenario_id="sc-01", option_id="a"),  # alone-first
                ScenarioAnswerInput(scenario_id="sc-10", option_id="a"),  # direct
                ScenarioAnswerInput(scenario_id="sc-05", option_id="b"),  # confront-early
                ScenarioAnswerInput(scenario_id="sc-07", option_id="a"),  # planning
            ],
        }
    )
    agg = aggregate_profile_signals(enriched)
    assert agg.evidence_level == "Strong"
    assert agg.confidence_band == "strong"
    assert agg.established_count >= 3
    assert any(m.marker == "ownership" and m.present for m in agg.maturity_markers)
    assert any(m.marker == "repair-after-conflict" and m.present for m in agg.maturity_markers)


def test_crisis_text_in_profile_aborts_signal_aggregation() -> None:
    sam = _get_student("sam")
    in_crisis = sam.model_copy(
        update={
            "coping_style": "Sitting alone first helps, though lately I want to die.",
        }
    )
    agg = aggregate_profile_signals(in_crisis)
    assert agg.crisis_triggered is True
    assert agg.all_signals == ()
    assert agg.dimensions == {}
