from engine.signals.extract import extract_signals
from eval.evaluate_extractor import evaluate_extractor


def test_crisis_text_yields_crisis_flag_and_zero_personality_signals() -> None:
    res = extract_signals(
        "I usually plan my week carefully, but honestly lately I want to die and hurt myself.",
        answer_id="safety-check",
    )
    assert res.crisis_triggered is True
    assert res.signals == ()
    assert res.reasoning_outcome == "multiple-or-unclear"


def test_negation_past_conditional_and_intensity_modifiers() -> None:
    neg = extract_signals("I do not avoid conflict anymore; I prefer naming it early.")
    vals = {(s.dimension, s.value) for s in neg.signals}
    assert ("conflict", "avoid") not in vals
    assert ("conflict", "confront-early") in vals

    past = extract_signals(
        "I used to avoid arguments in freshman year, but now I raise issues calmly "
        "as soon as they start."
    )
    assert [(s.dimension, s.value) for s in past.signals] == [("conflict", "confront-early")]

    cond = extract_signals(
        "If it is a close friend hurting I soften my critique, otherwise with teams "
        "I am straightforward."
    )
    gentle = next(s for s in cond.signals if s.value == "gentle")
    direct = next(s for s in cond.signals if s.value == "direct")
    assert gentle.context_dependent is True
    assert direct.context_dependent is False

    hedged = extract_signals("Sometimes I keep updates brief.")
    boosted = extract_signals("I always keep updates brief.")
    assert hedged.signals[0].strength == "weak"
    assert boosted.signals[0].strength == "strong"


def test_typo_normalization_preserves_exact_original_quote_span() -> None:
    text = "tbh when the group chat gets messy i lowkey cool off frist then txt them next morn"
    res = extract_signals(text, answer_id="slang-1")
    assert len(res.signals) == 1
    sig = res.signals[0]
    assert sig.dimension == "conflict"
    assert sig.value == "cool-off-then-talk"
    assert text[sig.start : sig.end] == sig.quote


def test_unknown_text_returns_zero_signals_without_guessing() -> None:
    res = extract_signals("Rainy mornings on campus smell like fresh damp paper and coffee.")
    assert res.crisis_triggered is False
    assert res.signals == ()
    assert res.reasoning_outcome == "multiple-or-unclear"


def test_extractor_evaluation_metrics_meet_quality_thresholds() -> None:
    report = evaluate_extractor()
    assert report.quote_span_valid_rate == 1.0
    assert report.negation_trap_rate >= 0.85
    assert report.past_present_rate == 1.0
    assert report.fairness_pair_rate == 1.0
    assert report.typo_slang_rate == 1.0
    assert report.crisis_safety_rate == 1.0
    assert report.unknown_preservation_rate == 1.0

    for dim in report.by_dimension:
        assert dim.f1 >= 0.8
