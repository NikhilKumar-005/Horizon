import pytest
from compatibility.mbti import (
    MBTIEngine,
    MBTIResult,
    calculate_mbti_compatibility_signal,
    HORIZON_MBTI_QUESTIONS,
)


def test_questionnaire_definition():
    questions = MBTIEngine.get_questions()
    assert len(questions) == 16
    for dim in ["EI", "SN", "TF", "JP"]:
        dim_q = MBTIEngine.get_questions_by_dimension(dim)
        assert len(dim_q) == 4
        for q in dim_q:
            assert q.dimension == dim
            assert q.pole_a in ("E", "S", "T", "J")
            assert q.pole_b in ("I", "N", "F", "P")


def test_all_pole_a_scoring():
    # Value 1 represents strong Pole A (E, S, T, J)
    answers = {q.id: 1 for q in HORIZON_MBTI_QUESTIONS}
    result = MBTIEngine.score_assessment(answers)

    assert result.is_complete is True
    assert result.answered_count == 16
    assert result.type_code == "ESTJ"
    assert result.dimension_scores["EI"].dominant_pole == "E"
    assert result.dimension_scores["EI"].score_a == 1.0
    assert result.dimension_scores["SN"].dominant_pole == "S"
    assert result.dimension_scores["TF"].dominant_pole == "T"
    assert result.dimension_scores["JP"].dominant_pole == "J"


def test_all_pole_b_scoring():
    # Value 5 represents strong Pole B (I, N, F, P)
    answers = {q.id: 5 for q in HORIZON_MBTI_QUESTIONS}
    result = MBTIEngine.score_assessment(answers)

    assert result.is_complete is True
    assert result.type_code == "INFP"
    assert result.dimension_scores["EI"].dominant_pole == "I"
    assert result.dimension_scores["EI"].score_b == 1.0
    assert result.dimension_scores["SN"].dominant_pole == "N"
    assert result.dimension_scores["TF"].dominant_pole == "F"
    assert result.dimension_scores["JP"].dominant_pole == "P"


def test_intj_profile_scoring():
    # Construct INTJ answers:
    # EI: I (value 5)
    # SN: N (value 5)
    # TF: T (value 1)
    # JP: J (value 1)
    answers = {}
    for q in HORIZON_MBTI_QUESTIONS:
        if q.dimension == "EI":
            answers[q.id] = 5  # I
        elif q.dimension == "SN":
            answers[q.id] = 5  # N
        elif q.dimension == "TF":
            answers[q.id] = 1  # T
        elif q.dimension == "JP":
            answers[q.id] = 1  # J

    result = MBTIEngine.score_assessment(answers)
    assert result.is_complete is True
    assert result.type_code == "INTJ"
    assert result.dimension_scores["TF"].dominant_pole == "T"
    assert result.dimension_scores["JP"].dominant_pole == "J"


def test_incomplete_assessment():
    # Answer only EI and SN questions
    answers = {
        "ei_1": 5, "ei_2": 5, "ei_3": 5, "ei_4": 5,
        "sn_1": 5, "sn_2": 5, "sn_3": 5, "sn_4": 5,
    }
    result = MBTIEngine.score_assessment(answers)

    assert result.is_complete is False
    assert result.answered_count == 8
    assert result.type_code == "IN??"
    assert result.dimension_scores["EI"].dominant_pole == "I"
    assert result.dimension_scores["SN"].dominant_pole == "N"
    assert result.dimension_scores["TF"].dominant_pole == "?"
    assert result.dimension_scores["JP"].dominant_pole == "?"


def test_retaking_and_updating_assessment():
    # First attempt: answered as ISTJ
    first_answers = {
        "ei_1": 5, "ei_2": 5, "ei_3": 5, "ei_4": 5,  # I
        "sn_1": 1, "sn_2": 1, "sn_3": 1, "sn_4": 1,  # S
        "tf_1": 1, "tf_2": 1, "tf_3": 1, "tf_4": 1,  # T
        "jp_1": 1, "jp_2": 1, "jp_3": 1, "jp_4": 1,  # J
    }
    res1 = MBTIEngine.score_assessment(first_answers)
    assert res1.type_code == "ISTJ"

    # Retake: update SN questions from S to N
    updated_answers = {
        "sn_1": 5, "sn_2": 5, "sn_3": 5, "sn_4": 5,  # N
    }
    res2 = MBTIEngine.score_assessment(updated_answers, previous_result=res1)
    assert res2.is_complete is True
    assert res2.type_code == "INTJ"
    assert res2.dimension_scores["SN"].dominant_pole == "N"
    # Preserved EI, TF, JP from previous result
    assert res2.dimension_scores["EI"].dominant_pole == "I"
    assert res2.dimension_scores["TF"].dominant_pole == "T"
    assert res2.dimension_scores["JP"].dominant_pole == "J"


def test_out_of_bounds_answers_clamped():
    answers = {"ei_1": -10, "ei_2": 99, "ei_3": 3, "ei_4": 3}
    result = MBTIEngine.score_assessment(answers)
    assert result.dimension_scores["EI"].score_a <= 1.0
    assert result.dimension_scores["EI"].score_a >= 0.0


def test_mbti_compatibility_signal():
    # INTJ vs ENFP
    intj_answers = {q.id: (5 if q.dimension in ("EI", "SN") else 1) for q in HORIZON_MBTI_QUESTIONS}
    enfp_answers = {q.id: (1 if q.dimension == "EI" else 5) for q in HORIZON_MBTI_QUESTIONS}

    intj_res = MBTIEngine.score_assessment(intj_answers)
    enfp_res = MBTIEngine.score_assessment(enfp_answers)

    score, strengths, dynamics = calculate_mbti_compatibility_signal(intj_res, enfp_res)
    assert score > 0.60
    # Both share N (intuitive perspective)
    assert any("intuitive" in s.lower() for s in strengths)
    # Complementary dynamics (T/F and J/P balance)
    assert len(dynamics) > 0


def test_mbti_missing_or_incomplete_signal():
    # Missing result should yield neutral score without errors
    score, strengths, dynamics = calculate_mbti_compatibility_signal(None, None)
    assert score == 0.5
    assert len(dynamics) > 0


def test_balanced_margin_sets_dominant_pole_to_x_and_is_neutral():
    # All neutral answers (3) -> score_a == 0.5, margin == 0.0 -> dominant_pole == "X"
    balanced_answers = {q.id: 3 for q in HORIZON_MBTI_QUESTIONS}
    balanced_res = MBTIEngine.score_assessment(balanced_answers)

    assert balanced_res.is_complete is True
    assert balanced_res.type_code == "XXXX"
    for dim in ["EI", "SN", "TF", "JP"]:
        assert balanced_res.dimension_scores[dim].dominant_pole == "X"
        assert balanced_res.dimension_scores[dim].margin == 0.0

    # Mixed balanced vs definite INTJ should treat "X" as neutral (no mutual or opposite claims for X dims)
    intj_answers = {q.id: (5 if q.dimension in ("EI", "SN") else 1) for q in HORIZON_MBTI_QUESTIONS}
    intj_res = MBTIEngine.score_assessment(intj_answers)

    score, strengths, dynamics = calculate_mbti_compatibility_signal(balanced_res, intj_res)
    assert 0.5 <= score <= 1.0
    assert strengths == []
    assert dynamics == []

    # Balanced vs Balanced should also produce no mutual-pole or opposite-pole claims
    score_bb, strengths_bb, dynamics_bb = calculate_mbti_compatibility_signal(balanced_res, balanced_res)
    assert score_bb == 1.0
    assert strengths_bb == []
    assert dynamics_bb == []
