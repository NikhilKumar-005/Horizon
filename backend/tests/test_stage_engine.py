import re

import pytest
from data.seed_loader import find_student_by_id, load_seed_students
from engine.confidence import assess_anchor_confidence
from engine.ranking import evaluate_discovery_matches, rank_all_candidates
from engine.stages.philosophical_alignment import evaluate_philosophical_alignment
from schemas.signals import ScenarioAnswerInput
from schemas.student import StudentStance

_FULL_PERSONAS = ("aarav", "meera", "kabir", "zoya", "rohan")


def _collect_card_strings(card: object) -> list[str]:
    from schemas.matching import MatchExplanationCard

    assert isinstance(card, MatchExplanationCard)
    texts = [card.headline, card.why_might_connect]
    for sec in (
        card.shared_ground,
        card.aligned_perspectives,
        card.complementary_dynamics,
        card.differences_to_notice,
        card.practical_readiness,
    ):
        for item in sec:
            texts.extend(
                [item.claim, item.from_answers.anchor_quote, item.from_answers.candidate_quote]
            )
    for starter in card.conversation_starters:
        texts.append(starter.prompt)
    return texts


@pytest.mark.parametrize("persona_id", _FULL_PERSONAS)
def test_returns_three_diverse_grounded_matches_with_zero_percentages(persona_id: str) -> None:
    students = load_seed_students()
    anchor = find_student_by_id(persona_id)
    assert anchor is not None

    result = evaluate_discovery_matches(anchor, students, "all")
    assert result.insufficient_evidence is False
    assert len(result.matches) == 3
    assert result.evaluated_count >= 5

    archetypes = [m.card.lead_archetype for m in result.matches]
    assert len(set(archetypes)) == 3

    candidate_ids = [m.candidate.id for m in result.matches]
    assert len(set(candidate_ids)) == 3
    assert persona_id not in candidate_ids

    for match in result.matches:
        assert len(match.stages) == 6
        assert len(match.card.conversation_starters) >= 1
        for text in _collect_card_strings(match.card):
            assert not re.search(r"\d+%", text)
            assert "compatibility score" not in text.lower()
            assert not re.search(r"\b(sad|angry|anxious mood|depressed mood)\b", text.lower())

        evidence = (
            match.card.shared_ground
            + match.card.aligned_perspectives
            + match.card.complementary_dynamics
            + match.card.differences_to_notice
            + match.card.practical_readiness
        )
        assert len(evidence) >= 2
        for item in evidence:
            assert item.from_answers.anchor_quote.strip()
            assert item.from_answers.candidate_quote.strip()


def test_deterministic_repeated_ranking() -> None:
    students = load_seed_students()
    aarav = find_student_by_id("aarav")
    assert aarav is not None
    run1 = evaluate_discovery_matches(aarav, students, "all")
    run2 = evaluate_discovery_matches(aarav, students, "all")
    assert [m.candidate.id for m in run1.matches] == [m.candidate.id for m in run2.matches]
    assert [m.card.why_might_connect for m in run1.matches] == [
        m.card.why_might_connect for m in run2.matches
    ]


def test_aarav_avoids_decoy_karan_and_elevates_meera_on_whatif() -> None:
    students = load_seed_students()
    aarav = find_student_by_id("aarav")
    assert aarav is not None

    top_res = evaluate_discovery_matches(aarav, students, "all")
    baseline_top = [m.candidate.id for m in top_res.matches]
    assert "karan" not in baseline_top

    full_ranked = rank_all_candidates(aarav, students, "all")
    ids = [r.candidate.id for r in full_ranked]
    assert ids.index("karan") > ids.index("nadia")

    baseline_meera = ids.index("meera")
    shifted = aarav.model_copy(
        update={
            "coping_style": "Talks stress out immediately with trusted friends to gain clarity.",
            "communication_style": (
                "Talks through half-formed ideas aloud and welcomes spontaneous back-and-forth."
            ),
            "looking_for": ["project", "conversation", "study"],
            "insights": [
                item
                for item in (aarav.insights or [])
                if item.theme not in {"Under stress", "Communication"}
            ],
        }
    )
    shifted_ids = [r.candidate.id for r in rank_all_candidates(shifted, students, "all")]
    assert shifted_ids.index("meera") < baseline_meera


def test_sam_hits_insufficient_safeguard_and_upgrades_when_enriched() -> None:
    students = load_seed_students()
    sam = find_student_by_id("sam")
    assert sam is not None

    conf = assess_anchor_confidence(sam)
    assert conf.insufficient_evidence is True
    assert conf.tier == "Emerging"

    disc = evaluate_discovery_matches(sam, students, "all")
    assert disc.insufficient_evidence is True
    assert disc.matches == ()
    assert "We need to know you a little better" in (disc.gentle_notice or "")

    enriched = sam.model_copy(
        update={
            "answered_count": 9,
            "interests": ["Philosophy of mind", "Quiet long-distance cycling", "Indie folk guitar"],
            "goals": ["Build a small reading circle around ethics of technology"],
            "values": ["Intellectual honesty", "Careful listening", "Emotional steadiness"],
            "communication_style": (
                "Reflective written thoughts first, then calm unhurried conversation."
            ),
            "coping_style": "Needs a quiet walk to settle before opening up to a friend.",
            "conflict_style": "Listens carefully, names shared intent, avoids blame.",
            "strengths": ["Thoughtful synthesis", "Calm listener"],
            "growth_areas": ["Speaking up earlier in groups"],
            "availability_windows": ["Tue evening", "Sat morning"],
            "looking_for": ["friend", "conversation", "study"],
        }
    )
    upgraded = evaluate_discovery_matches(enriched, students, "all")
    assert upgraded.insufficient_evidence is False
    assert len(upgraded.matches) == 3


def test_unclear_reasoning_makes_no_claim_and_complementary_signal_pairing_cites_quotes() -> None:
    aarav = find_student_by_id("aarav")
    meera = find_student_by_id("meera")
    assert aarav is not None and meera is not None

    unclear_stance = StudentStance(
        statement_id="st-unclear",
        statement="Plans are meant to be adapted.",
        position="agree",
        reasoning="Could swing either way honestly, no fixed driver.",
        visibility="quotable",
    )
    pa = evaluate_philosophical_alignment(
        aarav.model_copy(update={"stances": [unclear_stance]}),
        meera.model_copy(update={"stances": [unclear_stance]}),
    )
    assert not any(ev.claim_type == "stance-deep-reasoning" for ev in pa.evidence)

    # Heuristic pairing table ("gives each other space and prompts")
    from engine.stages.complementary_dynamics import evaluate_complementary_dynamics

    a_sig = aarav.model_copy(
        update={
            "scenario_answers": [ScenarioAnswerInput(scenario_id="sc-01", option_id="a")],
        }
    )
    b_sig = meera.model_copy(
        update={
            "scenario_answers": [ScenarioAnswerInput(scenario_id="sc-01", option_id="b")],
        }
    )
    cd = evaluate_complementary_dynamics(a_sig, b_sig)
    bal = next((ev for ev in cd.evidence if ev.claim_type == "coping-balance"), None)
    assert bal is not None
    assert "Gives each other space and prompts" in bal.claim
    assert bal.from_answers.anchor_quote
    assert bal.from_answers.candidate_quote
