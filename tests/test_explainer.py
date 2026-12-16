import pytest
from data.synthetic_profiles import get_synthetic_profiles
from compatibility.scorer import CompatibilityEngine
from compatibility.explainer import MatchExplainer


@pytest.fixture
def profiles():
    return get_synthetic_profiles()


def test_explainer_does_not_leak_percentages_or_ranks(profiles):
    """
    Ensure the public MatchDiscoveryCard contains zero percentage symbols,
    zero decimal score leaks (e.g., '0.89' or '89%'), and no ordinal ranks ('#1', 'Rank 1').
    """
    alex = profiles["alex"]
    charlie = profiles["charlie"]
    engine = CompatibilityEngine()
    scored = engine.evaluate_and_rank_pair(alex, charlie, mode="project_collaborator")

    card = MatchExplainer.generate_discovery_card(alex, charlie, scored)
    text = card.format_as_text()

    # Must contain qualitative insights
    assert "Shared Ground" in text or "Aligned Perspectives" in text
    assert "Complementary Dynamics" in text
    assert "Thoughtful Conversation Starters" in text

    # Must not contain percentage signs or raw rank markers
    assert "%" not in text
    assert "Rank #" not in text
    assert "#1" not in text
    assert "Score:" not in text

    # Verify no decimal probability or internal score leaks
    score_str = f"{scored.compatibility_score}"
    assert score_str not in text


def test_explainer_respects_shared_life_lesson_permission(profiles):
    """
    Charlie has share_with_matches=True for a life lesson, so it should be included.
    Blake has no shared life lessons, so it should be None.
    """
    alex = profiles["alex"]
    charlie = profiles["charlie"]
    blake = profiles["blake"]
    engine = CompatibilityEngine()

    charlie_scored = engine.evaluate_and_rank_pair(alex, charlie)
    charlie_card = MatchExplainer.generate_discovery_card(alex, charlie, charlie_scored)
    assert charlie_card.shared_life_insight is not None
    assert "Rushing a piece of music" in charlie_card.shared_life_insight

    blake_scored = engine.evaluate_and_rank_pair(alex, blake)
    blake_card = MatchExplainer.generate_discovery_card(alex, blake, blake_scored)
    assert blake_card.shared_life_insight is None


def test_explainer_communicates_differences_and_unknowns(profiles):
    """
    Verify that differences worth exploring and transparency notes are included.
    """
    alex = profiles["alex"]
    maya = profiles["maya"]
    sam = profiles["sam"]
    fiona = profiles["fiona"]
    engine = CompatibilityEngine()

    maya_scored = engine.evaluate_and_rank_pair(alex, maya, mode="friendship")
    maya_card = MatchExplainer.generate_discovery_card(alex, maya, maya_scored)
    assert len(maya_card.aligned_perspectives) > 0
    assert maya_card.transparency_note.startswith("High confidence:")

    sam_scored = engine.evaluate_and_rank_pair(alex, sam, mode="project_collaborator")
    sam_card = MatchExplainer.generate_discovery_card(alex, sam, sam_scored)
    assert len(sam_card.differences_worth_exploring) > 0

    fiona_scored = engine.evaluate_and_rank_pair(alex, fiona, mode="friendship")
    fiona_card = MatchExplainer.generate_discovery_card(alex, fiona, fiona_scored)
    assert "Preliminary Discovery" in fiona_card.headline
    assert fiona_card.transparency_note.startswith("Preliminary discovery:")
    assert "kept private" in fiona_card.transparency_note


def test_tension_never_appears_in_positive_sections(profiles):
    """
    Tension / difference signals must only appear under differences_worth_exploring,
    never in shared_ground, aligned_perspectives, complementary_dynamics, or practical_readiness.
    """
    alex = profiles["alex"]
    blake = profiles["blake"]
    sam = profiles["sam"]
    engine = CompatibilityEngine()

    tension_phrases = (
        "Potential tension in conflict resolution",
        "Different pacing under stress",
        "Minimal overlapping free time windows",
    )

    for candidate, mode in ((blake, "friendship"), (blake, "project_collaborator"), (sam, "project_collaborator")):
        scored = engine.evaluate_and_rank_pair(alex, candidate, mode=mode)
        card = MatchExplainer.generate_discovery_card(alex, candidate, scored)
        positive_items = (
            card.shared_ground
            + card.aligned_perspectives
            + card.complementary_dynamics
            + card.practical_readiness
        )
        for item in positive_items:
            for phrase in tension_phrases:
                assert phrase not in item

    # Verify Blake in friendship actually triggers coping pacing tension in differences only
    blake_scored = engine.evaluate_and_rank_pair(alex, blake, mode="friendship")
    blake_card = MatchExplainer.generate_discovery_card(alex, blake, blake_scored)
    diffs_text = "\n".join(blake_card.differences_worth_exploring)
    assert "Different pacing under stress" in diffs_text

    # Verify disjoint availability triggers minimal overlap tension in differences only
    dan = profiles["dan"]
    bd_scored = engine.evaluate_and_rank_pair(blake, dan, mode="project_collaborator")
    bd_card = MatchExplainer.generate_discovery_card(blake, dan, bd_scored)
    assert "Minimal overlapping free time windows" not in "\n".join(bd_card.practical_readiness)
    assert "Minimal overlapping free time windows" in "\n".join(bd_card.differences_worth_exploring)

    # Verify gentle_async vs immediate_confrontation puts conflict tension in differences only
    gentle_alex = alex.model_copy(deep=True)
    gentle_alex.coping_and_regulation.conflict_style.disposition = "gentle_async"
    ga_scored = engine.evaluate_and_rank_pair(gentle_alex, blake, mode="friendship")
    ga_card = MatchExplainer.generate_discovery_card(gentle_alex, blake, ga_scored)
    assert "Potential tension in conflict resolution" not in "\n".join(ga_card.aligned_perspectives)
    assert "Potential tension in conflict resolution" in "\n".join(ga_card.differences_worth_exploring)


def test_rejected_statuses_have_neutral_headline_and_no_starters(profiles):
    """
    filtered_constraint, below_threshold, and not_opted_in cards use a neutral headline
    and omit conversation starters while maintaining no score/rank leaks.
    """
    alex = profiles["alex"]
    engine = CompatibilityEngine()

    cases = [
        (profiles["george"], "friendship", "filtered_constraint"),
        (profiles["blake"], "project_collaborator", "below_threshold"),
        (profiles["sofia"], "project_collaborator", "not_opted_in"),
    ]
    for candidate, mode, expected_status in cases:
        scored = engine.evaluate_and_rank_pair(alex, candidate, mode=mode)
        assert scored.recommendation_status == expected_status
        card = MatchExplainer.generate_discovery_card(alex, candidate, scored)
        assert card.headline == "Not recommended for this mode"
        assert "Worth Exploring" not in card.headline
        assert card.conversation_starters == []
        text = card.format_as_text()
        assert "%" not in text
        assert "Rank #" not in text
        assert "Score:" not in text


def test_no_private_value_summary_or_underscores_in_card_text(profiles):
    """
    Card text must not leak private value summaries or contain '_' slug characters.
    """
    alex = profiles["alex"]
    engine = CompatibilityEngine()

    # Check Alex's private summary text does not leak
    charlie_scored = engine.evaluate_and_rank_pair(alex, profiles["charlie"], mode="project_collaborator")
    charlie_card = MatchExplainer.generate_discovery_card(alex, profiles["charlie"], charlie_scored)
    charlie_text = charlie_card.format_as_text()
    assert "Believes real learning requires admitting when you are wrong" not in charlie_text
    assert any("You both place weight on" in p for p in charlie_card.aligned_perspectives)

    for key in ("charlie", "blake", "dan", "elena", "fiona", "george", "sofia"):
        candidate = profiles[key]
        for mode in ("friendship", "project_collaborator"):
            scored = engine.evaluate_and_rank_pair(alex, candidate, mode=mode)
            card = MatchExplainer.generate_discovery_card(alex, candidate, scored)
            assert "_" not in card.format_as_text()


def test_card_text_deterministic_across_calls_and_hash_seeds(profiles):
    """
    Card text for the same pair must be identical across 20 repeated calls
    and across PYTHONHASHSEED=0 and PYTHONHASHSEED=1 subprocess runs.
    """
    import os
    import subprocess
    import sys

    alex = profiles["alex"]
    charlie = profiles["charlie"]
    engine = CompatibilityEngine()

    texts = []
    for _ in range(20):
        scored = engine.evaluate_and_rank_pair(alex, charlie, mode="project_collaborator")
        card = MatchExplainer.generate_discovery_card(alex, charlie, scored)
        texts.append(card.format_as_text())
    assert len(set(texts)) == 1

    script = (
        "from data.synthetic_profiles import get_synthetic_profiles; "
        "from compatibility.scorer import CompatibilityEngine; "
        "from compatibility.explainer import MatchExplainer; "
        "p = get_synthetic_profiles(); "
        "e = CompatibilityEngine(); "
        "s = e.evaluate_and_rank_pair(p['alex'], p['charlie'], mode='project_collaborator'); "
        "print(MatchExplainer.generate_discovery_card(p['alex'], p['charlie'], s).format_as_text())"
    )
    outputs = []
    for seed in ("0", "1"):
        env = os.environ.copy()
        env["PYTHONHASHSEED"] = seed
        proc = subprocess.run(
            [sys.executable, "-c", script],
            capture_output=True,
            text=True,
            env=env,
            check=True,
        )
        outputs.append(proc.stdout)
    assert outputs[0] == outputs[1]
    assert outputs[0].strip() == texts[0].strip()


def test_top_matches_endpoint_has_no_scores_or_ranks():
    """
    GET /api/top/{user_id} must return at most 3 qualifying discovery cards
    and contain zero numeric score or rank fields anywhere in the payload.
    """
    import server
    from compatibility.explainer import MatchDiscoveryCard

    def _assert_no_scores_or_ranks(obj):
        if isinstance(obj, dict):
            for k, v in obj.items():
                assert "score" not in k.lower()
                assert "rank" not in k.lower()
                _assert_no_scores_or_ranks(v)
        elif isinstance(obj, list):
            for elem in obj:
                _assert_no_scores_or_ranks(elem)
        else:
            assert not isinstance(obj, (int, float))

    for uid, mode, expected_max in (
        ("usr_alex", "project_collaborator", 3),
        ("usr_alex", "study_partner", 2),
        ("usr_sofia", "project_collaborator", 0),
    ):
        payload = server.get_top_matches(uid, mode=mode)
        assert isinstance(payload, list)
        assert len(payload) <= 3
        assert len(payload) == expected_max
        _assert_no_scores_or_ranks(payload)
        for item in payload:
            assert item["recommendation_status"] in ("recommended", "preliminary_match")
            card = MatchDiscoveryCard(**item["discovery_card"])
            text = card.format_as_text()
            assert "%" not in text
            assert "Rank #" not in text
            assert "#1" not in text
            assert "Score:" not in text
