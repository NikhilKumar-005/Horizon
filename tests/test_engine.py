import pytest
from data.synthetic_profiles import get_synthetic_profiles
from compatibility.models import MatchingMode
from compatibility.dimensions import check_hard_constraints, evaluate_pair
from compatibility.scorer import CompatibilityEngine
from compatibility.explainer import MatchExplainer


@pytest.fixture
def profiles():
    return get_synthetic_profiles()


def test_superficial_trap_penalized(profiles):
    """
    Scenario A: Identical interests but clashing values and opposing coping.
    Naive matcher would score 100%, but HORIZON must penalize alignment and complementarity.
    """
    alex = profiles["alex"]
    blake = profiles["blake"]
    engine = CompatibilityEngine(recommendation_threshold=0.55)

    res = engine.evaluate_and_rank_pair(alex, blake, mode="project_collaborator")

    # Similarity is high due to shared interests
    assert res.evaluation.similarity.score >= 0.70
    # Alignment is heavily penalized due to clashing stances on intellectual humility & craftsmanship
    assert res.evaluation.alignment.score < 0.40
    # Blake is not recommended for project collaboration
    assert not res.is_recommended
    assert res.compatibility_score < 0.55


def test_hidden_gem_discovered(profiles):
    """
    Scenario B: Zero overlapping interest names, but high alignment and complementary skills.
    Naive matcher would score 0%, but HORIZON recognizes high compatibility.
    """
    alex = profiles["alex"]
    charlie = profiles["charlie"]
    engine = CompatibilityEngine(recommendation_threshold=0.55)

    res = engine.evaluate_and_rank_pair(alex, charlie, mode="project_collaborator")

    # Similarity is modest due to no shared hobby names
    assert res.evaluation.similarity.score < 0.35
    # Alignment is very high (shared humility, craftsmanship, calm resolution)
    assert res.evaluation.alignment.score >= 0.85
    # Complementarity is outstanding (Alex needs audio/UI, Charlie offers audio/UI)
    assert res.evaluation.complementarity.score >= 0.85
    # Overall recommendation is strong
    assert res.is_recommended
    assert res.compatibility_score >= 0.75
    assert res.confidence_tier in ("high", "moderate")


def test_hard_constraint_enforcement(profiles):
    """
    Scenario E: Incompatible in-person location requirement must halt recommendation.
    """
    alex = profiles["alex"]
    george = profiles["george"]
    engine = CompatibilityEngine()

    res = engine.evaluate_and_rank_pair(alex, george, mode="friendship")

    assert not res.evaluation.hard_constraints_passed
    assert len(res.evaluation.hard_constraint_violations) > 0
    assert "Boston vs London" in res.evaluation.hard_constraint_violations[0]
    assert res.compatibility_score == 0.0
    assert not res.is_recommended
    assert res.recommendation_status == "filtered_constraint"


def test_age_constraint_enforcement(profiles):
    """
    Age outside target range (Alex target: 19-25, Ava is 32)
    """
    alex = profiles["alex"]
    ava = profiles["ava"]
    engine = CompatibilityEngine()

    res = engine.evaluate_and_rank_pair(alex, ava, mode="friendship")
    assert not res.evaluation.hard_constraints_passed
    assert any("outside target range" in v for v in res.evaluation.hard_constraint_violations)
    assert res.recommendation_status == "filtered_constraint"


def test_missing_optional_location_does_not_filter(profiles):
    """
    Missing optional location (Chloe) must NOT trigger a constraint violation if remote is fine.
    """
    alex = profiles["alex"]
    chloe = profiles["chloe"]
    engine = CompatibilityEngine()

    res = engine.evaluate_and_rank_pair(alex, chloe, mode="project_collaborator")
    assert res.evaluation.hard_constraints_passed
    assert res.recommendation_status != "filtered_constraint"


def test_sparse_profile_separated_compatibility_and_confidence(profiles):
    """
    Fiona has only 1 hobby and no values/coping.
    Compatibility should be evaluated on observed dimension (Machine Learning).
    Confidence should be low/preliminary, without crushing compatibility to 0!
    """
    alex = profiles["alex"]
    fiona = profiles["fiona"]
    engine = CompatibilityEngine()

    res = engine.evaluate_and_rank_pair(alex, fiona, mode="friendship")

    # Compatibility on observed dimension is positive
    assert res.compatibility_score > 0.0
    # But confidence tier is preliminary due to missing sections
    assert res.confidence_tier == "preliminary"
    assert len(res.unknowns) > 0


def test_missing_mbti_does_not_break_matching(profiles):
    """
    Liam has no MBTI assessment at all, but rich values & interests.
    Engine must evaluate alignment and similarity smoothly without errors.
    """
    alex = profiles["alex"]
    liam = profiles["liam"]
    engine = CompatibilityEngine()

    res = engine.evaluate_and_rank_pair(alex, liam, mode="friendship")
    assert res.is_recommended
    assert res.compatibility_score >= 0.55
    assert res.evaluation.alignment.is_evaluated is True


def test_incomplete_mbti_handling(profiles):
    """
    Priya has incomplete MBTI ('IN??'). Engine processes available dimensions without crashing.
    """
    alex = profiles["alex"]
    priya = profiles["priya"]
    engine = CompatibilityEngine()

    res = engine.evaluate_and_rank_pair(alex, priya, mode="friendship")
    assert res.evaluation.alignment.is_evaluated is True
    assert res.compatibility_score > 0.50


def test_context_mode_weight_shifts(profiles):
    """
    Verify that mode changes dynamically shift ranking.
    For Alex and Charlie:
    In 'project_collaborator', complementarity (0.40) strongly boosts their score.
    In 'friendship', similarity (0.30) has higher weight, moderating the composite.
    """
    alex = profiles["alex"]
    charlie = profiles["charlie"]
    engine = CompatibilityEngine()

    project_res = engine.evaluate_and_rank_pair(alex, charlie, mode="project_collaborator")
    friendship_res = engine.evaluate_and_rank_pair(alex, charlie, mode="friendship")

    assert project_res.is_recommended
    assert friendship_res.is_recommended
    assert project_res.compatibility_score >= friendship_res.compatibility_score
