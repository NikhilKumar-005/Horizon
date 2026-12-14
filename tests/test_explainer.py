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
    fiona = profiles["fiona"]
    engine = CompatibilityEngine()

    maya_scored = engine.evaluate_and_rank_pair(alex, maya, mode="friendship")
    maya_card = MatchExplainer.generate_discovery_card(alex, maya, maya_scored)
    assert len(maya_card.aligned_perspectives) > 0

    fiona_scored = engine.evaluate_and_rank_pair(alex, fiona, mode="friendship")
    fiona_card = MatchExplainer.generate_discovery_card(alex, fiona, fiona_scored)
    assert "Preliminary" in fiona_card.headline or "private" in fiona_card.transparency_note
