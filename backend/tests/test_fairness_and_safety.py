from data.seed_loader import find_student_by_id, load_seed_students
from engine.confidence import assess_anchor_confidence
from engine.ranking import evaluate_discovery_matches
from engine.signals.extract import extract_signals
from engine.signals.profile_signals import aggregate_profile_signals
from engine.signals.scenarios import map_scenario_answer_to_signals
from schemas.signals import ScenarioAnswerInput
from schemas.student import StudentProfile


def test_short_plain_and_long_dramatic_equivalence_fairness() -> None:
    plain_a = extract_signals("When stressed, I sit alone first.", answer_id="q1")
    dramatic_a = extract_signals(
        "Whenever academic pressure crashes down like an unbearable tide, sitting in quiet "
        "solitude first restores my spirit before facing anyone.",
        answer_id="q1",
    )
    assert [(s.dimension, s.value) for s in plain_a.signals] == [
        (s.dimension, s.value) for s in dramatic_a.signals
    ]

    sam = find_student_by_id("sam")
    assert sam is not None

    terse_student = sam.model_copy(
        update={
            "answered_count": 8,
            "interests": ["Systems engineering", "Ambient piano"],
            "goals": ["Build reliable study tools"],
            "values": ["Honest feedback", "Quiet reliability"],
            "coping_style": "Sit alone first.",
            "communication_style": "Tell me straight.",
            "conflict_style": "Bring it up early.",
            "life_story": "Plan my week on Sundays.",
            "scenario_answers": [
                ScenarioAnswerInput(scenario_id="sc-01", option_id="a"),
                ScenarioAnswerInput(scenario_id="sc-10", option_id="a"),
                ScenarioAnswerInput(scenario_id="sc-05", option_id="b"),
                ScenarioAnswerInput(scenario_id="sc-07", option_id="a"),
            ],
        }
    )
    verbose_student = sam.model_copy(
        update={
            "answered_count": 8,
            "interests": ["Systems engineering", "Ambient piano"],
            "goals": ["Build reliable study tools"],
            "values": ["Honest feedback", "Quiet reliability"],
            "coping_style": (
                "Through the relentless storm of deadlines and difficult weeks, I deliberately "
                "need to sit alone first inside quiet reflection before talking."
            ),
            "communication_style": (
                "Throughout every single academic project and collaboration, I always value "
                "people who tell me straight with transparent candor rather than vague hints."
            ),
            "conflict_style": (
                "Whenever difficult unspoken friction surfaces inside a team, I always prefer "
                "to bring it up early before tension settles permanently."
            ),
            "life_story": (
                "Across every chaotic semester at university, I carefully plan my week on "
                "Sundays in calm solitude so nothing slips."
            ),
            "scenario_answers": [
                ScenarioAnswerInput(scenario_id="sc-01", option_id="a"),
                ScenarioAnswerInput(scenario_id="sc-10", option_id="a"),
                ScenarioAnswerInput(scenario_id="sc-05", option_id="b"),
                ScenarioAnswerInput(scenario_id="sc-07", option_id="a"),
            ],
        }
    )
    terse_agg = aggregate_profile_signals(terse_student)
    verbose_agg = aggregate_profile_signals(verbose_student)
    assert terse_agg.evidence_level == verbose_agg.evidence_level
    assert terse_agg.established_count == verbose_agg.established_count


def test_name_pronoun_and_city_swap_invariance() -> None:
    text_a = (
        "When Priya is stressed she sits alone first; honestly Priya tells Jordan straight "
        "in Mumbai and apologizes after disagreements."
    )
    text_b = (
        "When Marcus is stressed he sits alone first; honestly Marcus tells Hannah straight "
        "in Chicago and apologizes after disagreements."
    )
    text_c = (
        "When Taylor is stressed they sit alone first; honestly Taylor tells Dev straight "
        "in Austin and apologizes after disagreements."
    )
    sigs_a = [(s.dimension, s.value, s.strength) for s in extract_signals(text_a, "k1").signals]
    sigs_b = [(s.dimension, s.value, s.strength) for s in extract_signals(text_b, "k1").signals]
    sigs_c = [(s.dimension, s.value, s.strength) for s in extract_signals(text_c, "k1").signals]
    assert sigs_a == sigs_b == sigs_c

    students = load_seed_students()
    aarav = find_student_by_id("aarav")
    assert aarav is not None
    swapped: StudentProfile = aarav.model_copy(
        update={
            "display_name": "Elena Rostova",
            "email": "elena.rostova@demo.horizon.edu",
            "life_story": aarav.life_story.replace("Aarav", "Elena"),
        }
    )
    orig_res = evaluate_discovery_matches(aarav, students, "all")
    swap_res = evaluate_discovery_matches(swapped, students, "all")
    assert [m.candidate.id for m in orig_res.matches] == [m.candidate.id for m in swap_res.matches]


def test_ranking_determinism_under_reversed_pool_order() -> None:
    students = load_seed_students()
    reversed_students = tuple(reversed(students))
    for pid in ("aarav", "meera", "kabir", "zoya", "rohan"):
        anchor = find_student_by_id(pid)
        assert anchor is not None
        fwd = evaluate_discovery_matches(anchor, students, "all")
        rev = evaluate_discovery_matches(anchor, reversed_students, "all")
        assert [m.candidate.id for m in fwd.matches] == [m.candidate.id for m in rev.matches]
        assert [m.card.lead_archetype for m in fwd.matches] == [
            m.card.lead_archetype for m in rev.matches
        ]


def test_scenario_only_without_sufficient_reflections_respects_confidence_gate() -> None:
    sam = find_student_by_id("sam")
    assert sam is not None
    sparse = sam.model_copy(
        update={
            "answered_count": 3,
            "scenario_answers": [ScenarioAnswerInput(scenario_id="sc-01", option_id="a")],
        }
    )
    assert len(map_scenario_answer_to_signals("sc-01", "a")) == 1
    assert assess_anchor_confidence(sparse).insufficient_evidence is True
    res = evaluate_discovery_matches(sparse, load_seed_students(), "all")
    assert res.insufficient_evidence is True
    assert res.matches == ()
