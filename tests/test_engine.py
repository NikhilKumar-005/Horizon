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
    assert "Horizon City vs Away City" in res.evaluation.hard_constraint_violations[0]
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


def test_pair_evaluation_symmetry(profiles):
    """
    evaluate_and_rank_pair(a, b) and (b, a) must return identical compatibility scores
    and symmetric complementarity evidence regardless of argument order.
    """
    engine = CompatibilityEngine()
    pairs = [
        ("alex", "blake"),
        ("alex", "charlie"),
        ("alex", "dan"),
        ("alex", "elena"),
        ("dan", "elena"),
        ("blake", "charlie"),
    ]

    for key_a, key_b in pairs:
        a = profiles[key_a]
        b = profiles[key_b]
        shared_modes = [
            m for m in ("friendship", "project_collaborator")
            if m in a.active_matching_modes and m in b.active_matching_modes
        ]
        assert shared_modes
        for mode in shared_modes:
            res_ab = engine.evaluate_and_rank_pair(a, b, mode=mode)
            res_ba = engine.evaluate_and_rank_pair(b, a, mode=mode)
            assert res_ab.recommendation_status != "not_opted_in"
            assert res_ab.compatibility_score == res_ba.compatibility_score
            assert res_ab.evaluation.complementarity.score == res_ba.evaluation.complementarity.score
            assert set(res_ab.evaluation.complementarity.evidence) == set(
                res_ba.evaluation.complementarity.evidence
            )


def test_sparse_profile_overlap_similarity(profiles):
    """
    Overlap coefficient must not penalize sparse profiles when their listed interests match.
    """
    alex = profiles["alex"]
    fiona = profiles["fiona"]
    engine = CompatibilityEngine()

    res = engine.evaluate_and_rank_pair(alex, fiona, mode="friendship")
    assert res.evaluation.similarity.score >= 0.20


def test_confidence_tier_and_transparency_note_agree_at_boundary(profiles):
    """
    Confidence tier in scorer and transparency note in dimensions must use the same thresholds.
    """
    alex = profiles["alex"]
    engine = CompatibilityEngine()

    # Jordan sits in [0.70, 0.75) (~0.719); Chloe sits just below 0.70 (~0.687);
    # Priya sits just above 0.45 (~0.470); Noah sits just below 0.45 (~0.436).
    expected_prefixes = {
        "high": "High confidence:",
        "moderate": "Moderate confidence:",
        "preliminary": "Preliminary discovery:",
    }

    for candidate_key, mode in (
        ("jordan", "project_collaborator"),
        ("chloe", "project_collaborator"),
        ("priya", "friendship"),
        ("noah", "friendship"),
    ):
        candidate = profiles[candidate_key]
        scored = engine.evaluate_and_rank_pair(alex, candidate, mode=mode)
        card = MatchExplainer.generate_discovery_card(alex, candidate, scored)
        assert card.transparency_note.startswith(expected_prefixes[scored.confidence_tier])


def test_mode_opt_in_eligibility(profiles):
    """
    Alex vs Sofia in project_collaborator must return not_opted_in (Sofia only opted into creative_partner),
    while Alex vs Charlie remains eligible and recommended in both project_collaborator and friendship.
    """
    alex = profiles["alex"]
    sofia = profiles["sofia"]
    charlie = profiles["charlie"]
    engine = CompatibilityEngine()

    sofia_res = engine.evaluate_and_rank_pair(alex, sofia, mode="project_collaborator")
    assert sofia_res.recommendation_status == "not_opted_in"
    assert not sofia_res.is_recommended
    assert sofia_res.compatibility_score == 0.0
    assert sofia_res.internal_rank_score == 0.0
    assert sofia_res.filter_reason == "Sofia Rossi has not opted into project_collaborator"

    charlie_proj = engine.evaluate_and_rank_pair(alex, charlie, mode="project_collaborator")
    charlie_friend = engine.evaluate_and_rank_pair(alex, charlie, mode="friendship")
    assert charlie_proj.recommendation_status == "recommended"
    assert charlie_proj.is_recommended
    assert charlie_proj.compatibility_score >= 0.75
    assert charlie_friend.recommendation_status == "recommended"
    assert charlie_friend.is_recommended


def test_unverified_signals_excluded_and_confidence_weighted(profiles):
    """
    Signals with user_verified=False (e.g. Noah) must be excluded from scoring and kept in unknowns.
    Values and coping sub-signals must respect the confidence field consistently.
    """
    alex = profiles["alex"]
    noah = profiles["noah"]
    engine = CompatibilityEngine()

    res = engine.evaluate_and_rank_pair(alex, noah, mode="friendship")
    assert res.evaluation.similarity.score == 0.0
    assert res.evaluation.alignment.is_evaluated is False
    assert res.evaluation.alignment.score is None
    assert not res.is_recommended
    assert res.compatibility_score == 0.0
    assert any("Unverified interest signals excluded for Noah Green" in u for u in res.unknowns)
    assert any("Unverified value signals excluded for Noah Green" in u for u in res.unknowns)

    # Value confidence weighting: high-confidence aligned value should outweigh low-confidence clashing value
    a_val = alex.model_copy(deep=True)
    b_val = alex.model_copy(deep=True)
    a_val.goals = []
    b_val.goals = []
    a_val.coping_and_regulation = None
    b_val.coping_and_regulation = None
    a_val.mbti = None
    b_val.mbti = None
    b_val.values_and_philosophy[0].stance = 0.85  # intellectual_humility aligned
    b_val.values_and_philosophy[0].confidence = 1.0
    b_val.values_and_philosophy[1].stance = -0.80  # craftsmanship clashing
    a_val.values_and_philosophy[1].confidence = 0.1
    b_val.values_and_philosophy[1].confidence = 0.1
    low_conf_clash_eval = evaluate_pair(a_val, b_val, mode="friendship")
    a_val.values_and_philosophy[1].confidence = 1.0
    b_val.values_and_philosophy[1].confidence = 1.0
    high_conf_clash_eval = evaluate_pair(a_val, b_val, mode="friendship")
    assert low_conf_clash_eval.alignment.score > 0.85
    assert low_conf_clash_eval.alignment.score > high_conf_clash_eval.alignment.score

    # Unverified coping must be excluded from alignment/complementarity and placed in unknowns
    unverified_coping_b = alex.model_copy(deep=True)
    unverified_coping_b.coping_and_regulation.stress_response.user_verified = False
    unverified_coping_b.coping_and_regulation.conflict_style.user_verified = False
    coping_eval = evaluate_pair(alex, unverified_coping_b, mode="friendship")
    assert any("Unverified conflict resolution preference" in u for u in coping_eval.all_unknowns)
    assert any("Unverified stress response or support preference" in u for u in coping_eval.all_unknowns)


def test_mode_preference_hard_constraint(profiles):
    """
    HardConstraints.mode_preference must reject explicit in_person vs remote conflicts,
    while allowing hybrid with either.
    """
    alex = profiles["alex"]
    in_person_user = alex.model_copy(deep=True)
    in_person_user.hard_constraints.mode_preference = "in_person"

    remote_user = alex.model_copy(deep=True)
    remote_user.hard_constraints.mode_preference = "remote"

    passed, violations = check_hard_constraints(in_person_user, remote_user, mode="friendship")
    assert not passed
    assert any("Incompatible interaction mode preference" in v for v in violations)

    # Hybrid (alex) remains compatible with both in_person and remote
    assert check_hard_constraints(alex, remote_user, mode="friendship")[0] is True
    assert check_hard_constraints(alex, in_person_user, mode="friendship")[0] is True


def test_zoe_near_clone_of_alex(profiles):
    """
    Zoe is an identical-twin archetype of Alex and should score near the top with high confidence.
    """
    alex = profiles["alex"]
    zoe = profiles["zoe"]
    engine = CompatibilityEngine()

    for mode in ("friendship", "project_collaborator"):
        res = engine.evaluate_and_rank_pair(alex, zoe, mode=mode)
        assert res.is_recommended
        assert res.recommendation_status == "recommended"
        assert res.confidence_tier == "high"
        assert res.compatibility_score >= 0.90


def test_mia_in_person_campus_mismatch(profiles):
    """
    Mia requires in-person on West Campus while Alex is on North Campus:
    must filter in study_partner mode, but pass in friendship mode.
    """
    alex = profiles["alex"]
    mia = profiles["mia"]
    engine = CompatibilityEngine()

    study_res = engine.evaluate_and_rank_pair(alex, mia, mode="study_partner")
    assert not study_res.evaluation.hard_constraints_passed
    assert study_res.recommendation_status == "filtered_constraint"
    assert not study_res.is_recommended
    assert any("Different campus requirement" in v for v in study_res.evaluation.hard_constraint_violations)

    friend_res = engine.evaluate_and_rank_pair(alex, mia, mode="friendship")
    assert friend_res.evaluation.hard_constraints_passed
    assert friend_res.recommendation_status != "filtered_constraint"


def test_sam_and_jordan_profiles(profiles):
    """
    Verify Sam (blunt / immediate-dialogue pacing friction) and Jordan (structured founder synergy)
    against Alex in project_collaborator mode.
    """
    alex = profiles["alex"]
    sam = profiles["sam"]
    jordan = profiles["jordan"]
    engine = CompatibilityEngine()

    sam_res = engine.evaluate_and_rank_pair(alex, sam, mode="project_collaborator")
    assert sam_res.evaluation.hard_constraints_passed
    assert sam_res.evaluation.complementarity.score < 0.70
    assert any("Different pacing under stress" in d for d in sam_res.evaluation.complementarity.differences)

    jordan_res = engine.evaluate_and_rank_pair(alex, jordan, mode="project_collaborator")
    assert jordan_res.is_recommended
    assert jordan_res.recommendation_status == "recommended"
    assert jordan_res.confidence_tier == "high"
    assert jordan_res.compatibility_score >= 0.75
