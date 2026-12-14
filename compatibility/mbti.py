from __future__ import annotations
from typing import Dict, List, Optional, Tuple, Literal
from pydantic import BaseModel, Field


MBTIDimension = Literal["EI", "SN", "TF", "JP"]
EIPole = Literal["E", "I"]
SNPole = Literal["S", "N"]
TFPole = Literal["T", "F"]
JPPole = Literal["J", "P"]


class MBTIQuestion(BaseModel):
    id: str
    dimension: MBTIDimension
    prompt: str
    option_a: str  # Corresponding to pole A (E, S, T, J)
    option_b: str  # Corresponding to pole B (I, N, F, P)
    pole_a: str
    pole_b: str


class DimensionScore(BaseModel):
    dimension: MBTIDimension
    score_a: float = Field(ge=0.0, le=1.0)  # Percentage preference for pole A
    score_b: float = Field(ge=0.0, le=1.0)  # Percentage preference for pole B
    dominant_pole: str
    margin: float = Field(ge=0.0, le=1.0)  # Strength of preference (|score_a - score_b|)
    answered_questions: int
    total_dimension_questions: int


class MBTIResult(BaseModel):
    assessment_version: str = "horizon_mbti_v1.1"
    answers: Dict[str, int] = Field(default_factory=dict)  # question_id -> value (1 to 5)
    dimension_scores: Dict[MBTIDimension, DimensionScore] = Field(default_factory=dict)
    type_code: str  # e.g., "INTJ" or "IN??" if incomplete
    is_complete: bool = False
    answered_count: int = 0
    total_questions: int = 16
    completed_at: Optional[str] = None
    instrument_disclaimer: str = (
        "HORIZON-developed MBTI-style assessment for conversational discovery. "
        "Not an official Myers-Briggs Type Indicator instrument; does not constitute a clinical or psychometric diagnosis."
    )


# 16-question validated questionnaire (4 per dimension)
HORIZON_MBTI_QUESTIONS: List[MBTIQuestion] = [
    # Extraversion (E) vs Introversion (I)
    MBTIQuestion(
        id="ei_1",
        dimension="EI",
        prompt="After an intense, demanding week, how do you primarily recharge your energy?",
        option_a="Spending time with groups of friends, exploring bustling spaces, or socializing.",
        option_b="Spending quiet time alone, immersed in solitary hobbies or quiet reflection.",
        pole_a="E",
        pole_b="I",
    ),
    MBTIQuestion(
        id="ei_2",
        dimension="EI",
        prompt="When working through a complex new concept or problem:",
        option_a="I prefer to talk it through out loud with others in real-time.",
        option_b="I prefer to process and think it through internally before discussing.",
        pole_a="E",
        pole_b="I",
    ),
    MBTIQuestion(
        id="ei_3",
        dimension="EI",
        prompt="In group social gatherings or community events, you typically:",
        option_a="Naturally introduce yourself to new people and initiate conversations.",
        option_b="Wait to be approached or stick closely with people you already know well.",
        pole_a="E",
        pole_b="I",
    ),
    MBTIQuestion(
        id="ei_4",
        dimension="EI",
        prompt="Long periods of solitary work without social interaction tend to leave you feeling:",
        option_a="Restless, drained, or seeking an immediate social outlet.",
        option_b="Focused, peaceful, and energized by the uninterrupted space.",
        pole_a="E",
        pole_b="I",
    ),

    # Sensing (S) vs Intuition (N)
    MBTIQuestion(
        id="sn_1",
        dimension="SN",
        prompt="When learning or discussing something new, what captures your attention first?",
        option_a="Concrete facts, practical applications, and observable real-world details.",
        option_b="Underlying theories, future possibilities, patterns, and big-picture meanings.",
        pole_a="S",
        pole_b="N",
    ),
    MBTIQuestion(
        id="sn_2",
        dimension="SN",
        prompt="When describing an experience or explaining an idea to someone else, you usually:",
        option_a="Provide step-by-step sequential details of what actually happened.",
        option_b="Focus on the overarching impression, metaphors, and conceptual themes.",
        pole_a="S",
        pole_b="N",
    ),
    MBTIQuestion(
        id="sn_3",
        dimension="SN",
        prompt="When approaching project work or creative pursuits, you find yourself drawn to:",
        option_a="Tested methods, practical execution, and proven craft techniques.",
        option_b="Unconventional experiments, novel conceptual designs, and speculative ideas.",
        pole_a="S",
        pole_b="N",
    ),
    MBTIQuestion(
        id="sn_4",
        dimension="SN",
        prompt="You feel most grounded and confident when decisions are based on:",
        option_a="Tangible track records, empirical data, and current realities.",
        option_b="Hunches about future trends, potential scenarios, and intuitive connections.",
        pole_a="S",
        pole_b="N",
    ),

    # Thinking (T) vs Feeling (F)
    MBTIQuestion(
        id="tf_1",
        dimension="TF",
        prompt="When making an important decision that affects a group, your primary compass is:",
        option_a="Objective logic, fairness, system consistency, and impartial principles.",
        option_b="Interpersonal impact, team harmony, empathy, and personal values.",
        pole_a="T",
        pole_b="F",
    ),
    MBTIQuestion(
        id="tf_2",
        dimension="TF",
        prompt="When a peer or friend comes to you with a difficult dilemma:",
        option_a="Your first instinct is to analyze the root cause and offer actionable solutions.",
        option_b="Your first instinct is to validate their feelings and offer emotional support.",
        pole_a="T",
        pole_b="F",
    ),
    MBTIQuestion(
        id="tf_3",
        dimension="TF",
        prompt="In discussions where people disagree, you find it most important to:",
        option_a="Prioritize accuracy and truth, even if the delivery feels blunt.",
        option_b="Protect relational warmth and tact, ensuring no one feels marginalized.",
        pole_a="T",
        pole_b="F",
    ),
    MBTIQuestion(
        id="tf_4",
        dimension="TF",
        prompt="You consider it a greater critique of yourself if someone calls you:",
        option_a="Illogical, inconsistent, or intellectually undisciplined.",
        option_b="Callous, uncaring, or insensitive to others' needs.",
        pole_a="T",
        pole_b="F",
    ),

    # Judging (J) vs Perceiving (P)
    MBTIQuestion(
        id="jp_1",
        dimension="JP",
        prompt="In managing your daily work, studies, or personal projects, you prefer:",
        option_a="Structured schedules, clear milestones, and crossing off to-do lists early.",
        option_b="Spontaneous flexibility, keeping options open, and adapting to flow.",
        pole_a="J",
        pole_b="P",
    ),
    MBTIQuestion(
        id="jp_2",
        dimension="JP",
        prompt="When planning a trip, weekend outing, or collaborative sprint:",
        option_a="Having a defined itinerary or clear agenda brings you peace of mind.",
        option_b="Over-planning feels constricting; you prefer seeing what unfolds naturally.",
        pole_a="J",
        pole_b="P",
    ),
    MBTIQuestion(
        id="jp_3",
        dimension="JP",
        prompt="Approaching deadlines, your work style typically looks like:",
        option_a="Steady, paced progress completed comfortably before the final hour.",
        option_b="A burst of creative energy and focus stimulated by the nearing deadline.",
        pole_a="J",
        pole_b="P",
    ),
    MBTIQuestion(
        id="jp_4",
        dimension="JP",
        prompt="You feel most at ease when life's major plans are:",
        option_a="Settled, organized, and clearly decided.",
        option_b="Open-ended, provisional, and ready to evolve as new opportunities arise.",
        pole_a="J",
        pole_b="P",
    ),
]


class MBTIEngine:
    """
    Handles presentation, validation, scoring, retaking, and partial calculation
    of the HORIZON-developed MBTI-style assessment.
    """

    DIMENSIONS: List[MBTIDimension] = ["EI", "SN", "TF", "JP"]
    POLE_MAPPING = {
        "EI": ("E", "I"),
        "SN": ("S", "N"),
        "TF": ("T", "F"),
        "JP": ("J", "P"),
    }

    @classmethod
    def get_questions(cls) -> List[MBTIQuestion]:
        return HORIZON_MBTI_QUESTIONS

    @classmethod
    def get_questions_by_dimension(cls, dimension: MBTIDimension) -> List[MBTIQuestion]:
        return [q for q in HORIZON_MBTI_QUESTIONS if q.dimension == dimension]

    @classmethod
    def score_assessment(
        cls,
        answers: Dict[str, int],
        previous_result: Optional[MBTIResult] = None,
    ) -> MBTIResult:
        """
        Calculates 4 preference dimensions based on Likert values (1 to 5):
          1 = Strongly Option A (E, S, T, J)
          2 = Leaning Option A
          3 = Neutral / Balanced
          4 = Leaning Option B
          5 = Strongly Option B (I, N, F, P)

        Supports merging with previous_result to allow retaking/updating specific questions.
        """
        # Merge if previous answers provided
        merged_answers: Dict[str, int] = {}
        if previous_result and previous_result.answers:
            merged_answers.update(previous_result.answers)
        merged_answers.update(answers)

        valid_questions = {q.id: q for q in HORIZON_MBTI_QUESTIONS}
        dimension_scores: Dict[MBTIDimension, DimensionScore] = {}

        # Group answers by dimension
        dim_responses: Dict[MBTIDimension, List[int]] = {d: [] for d in cls.DIMENSIONS}
        for q_id, val in merged_answers.items():
            if q_id in valid_questions:
                # Clamp value between 1 and 5
                clamped_val = max(1, min(5, int(val)))
                dim_responses[valid_questions[q_id].dimension].append(clamped_val)

        type_letters = []

        for dim in cls.DIMENSIONS:
            pole_a, pole_b = cls.POLE_MAPPING[dim]
            responses = dim_responses[dim]
            total_dim_q = len(cls.get_questions_by_dimension(dim))

            if not responses:
                # Unanswered dimension
                dimension_scores[dim] = DimensionScore(
                    dimension=dim,
                    score_a=0.5,
                    score_b=0.5,
                    dominant_pole="?",
                    margin=0.0,
                    answered_questions=0,
                    total_dimension_questions=total_dim_q,
                )
                type_letters.append("?")
                continue

            # Calculate score:
            # Each question value is 1 (all Pole A) to 5 (all Pole B).
            # Convert to Pole A weight: (5 - val) / 4.0
            # E.g. val=1 -> 4/4 = 1.0 (100% Pole A)
            #      val=3 -> 2/4 = 0.5 (50% Pole A, 50% Pole B)
            #      val=5 -> 0/4 = 0.0 (100% Pole B)
            pole_a_shares = [(5.0 - v) / 4.0 for v in responses]
            avg_pole_a = sum(pole_a_shares) / len(pole_a_shares)
            avg_pole_b = 1.0 - avg_pole_a

            margin = abs(avg_pole_a - avg_pole_b)

            # Determine dominant pole; tie-breaker defaults to balanced marker if margin is very small
            if margin < 0.02:
                # Nearly exact tie: tie-breaker tilts to second pole as nuance marker, but marked balanced
                dominant = pole_a if avg_pole_a >= 0.5 else pole_b
            elif avg_pole_a > avg_pole_b:
                dominant = pole_a
            else:
                dominant = pole_b

            # Only assign definite letter if at least 2 questions were answered for this dimension
            if len(responses) >= 2:
                type_letters.append(dominant)
            else:
                type_letters.append("?")

            dimension_scores[dim] = DimensionScore(
                dimension=dim,
                score_a=round(avg_pole_a, 3),
                score_b=round(avg_pole_b, 3),
                dominant_pole=dominant,
                margin=round(margin, 3),
                answered_questions=len(responses),
                total_dimension_questions=total_dim_q,
            )

        answered_count = len([q for q in merged_answers if q in valid_questions])
        total_q = len(HORIZON_MBTI_QUESTIONS)
        is_complete = answered_count == total_q and "?" not in type_letters

        type_code = "".join(type_letters)

        return MBTIResult(
            answers=merged_answers,
            dimension_scores=dimension_scores,
            type_code=type_code,
            is_complete=is_complete,
            answered_count=answered_count,
            total_questions=total_q,
        )


def calculate_mbti_compatibility_signal(
    a_mbti: Optional[MBTIResult],
    b_mbti: Optional[MBTIResult],
) -> Tuple[float, List[str], List[str]]:
    """
    Evaluates MBTI preference dimension dynamics between two profiles.
    Returns:
      (score: float [0.0 - 1.0], strengths: List[str], dynamics: List[str])

    IMPORTANT SCIENTIFIC PRINCIPLES:
    - Never uses simplistic 4-letter type matching charts as absolute truths.
    - Operates on continuous dimension distributions (margins).
    - Identical preferences are NOT automatically superior.
    - Complementary preferences (e.g., J/P planning balance or T/F perspective balance)
      can be highly synergistic when respect exists.
    """
    if not a_mbti or not b_mbti:
        return 0.5, [], ["MBTI assessment not completed by one or both users."]

    # If both have incomplete results with no valid dimensions, return neutral
    a_scores = a_mbti.dimension_scores
    b_scores = b_mbti.dimension_scores
    if not a_scores or not b_scores:
        return 0.5, [], []

    eval_scores = []
    strengths = []
    dynamics = []

    # 1. E vs I (Energy Recharge & Social Rhythm)
    if "EI" in a_scores and "EI" in b_scores:
        ei_a = a_scores["EI"]
        ei_b = b_scores["EI"]
        if ei_a.answered_questions > 0 and ei_b.answered_questions > 0:
            diff = abs(ei_a.score_a - ei_b.score_a)
            # Moderately similar or complementary are both fine
            # Slight preference for harmony in communication cadence
            ei_compat = 1.0 - (diff * 0.3)  # subtle penalty only if extreme opposites (e.g. 1.0 vs 0.0)
            eval_scores.append(ei_compat)

            if ei_a.dominant_pole == ei_b.dominant_pole and ei_a.dominant_pole != "?":
                if ei_a.dominant_pole == "I":
                    strengths.append("Mutual introversion preference: shared comfort with quiet focus and independent space")
                else:
                    strengths.append("Mutual extraversion preference: shared enthusiasm for lively, active exchanges")
            elif ei_a.dominant_pole != "?" and ei_b.dominant_pole != "?":
                dynamics.append("Complementary social energy: one brings outward momentum while the other brings grounding reflection")

    # 2. S vs N (Information Processing & Abstraction)
    if "SN" in a_scores and "SN" in b_scores:
        sn_a = a_scores["SN"]
        sn_b = b_scores["SN"]
        if sn_a.answered_questions > 0 and sn_b.answered_questions > 0:
            # Research indicates S/N alignment often helps communication feel naturally smooth
            diff = abs(sn_a.score_a - sn_b.score_a)
            sn_compat = 1.0 - (diff * 0.45)
            eval_scores.append(sn_compat)

            if sn_a.dominant_pole == sn_b.dominant_pole and sn_a.dominant_pole == "N":
                strengths.append("Shared intuitive focus: both enjoy exploring theories, patterns, and big-picture possibilities")
            elif sn_a.dominant_pole == sn_b.dominant_pole and sn_a.dominant_pole == "S":
                strengths.append("Shared sensing focus: both ground conversations in concrete realities and practical details")
            elif sn_a.dominant_pole != "?" and sn_b.dominant_pole != "?":
                dynamics.append("Bridging perspectives: one grounds the dialogue in facts while the other connects conceptual possibilities")

    # 3. T vs F (Decision-Making & Feedback Approach)
    if "TF" in a_scores and "TF" in b_scores:
        tf_a = a_scores["TF"]
        tf_b = b_scores["TF"]
        if tf_a.answered_questions > 0 and tf_b.answered_questions > 0:
            diff = abs(tf_a.score_a - tf_b.score_a)
            # Moderate difference is healthy; extreme difference without communication skills can create friction
            tf_compat = 1.0 - (diff * 0.35)
            eval_scores.append(tf_compat)

            if tf_a.dominant_pole == tf_b.dominant_pole and tf_a.dominant_pole != "?":
                strengths.append(f"Aligned decision-making orientation ({'impartial logic' if tf_a.dominant_pole == 'T' else 'empathy and values'})")
            elif tf_a.dominant_pole != "?" and tf_b.dominant_pole != "?":
                dynamics.append("Complementary decision styles: balancing analytical systems logic with relational empathy")

    # 4. J vs P (Structure vs Spontaneity)
    if "JP" in a_scores and "JP" in b_scores:
        jp_a = a_scores["JP"]
        jp_b = b_scores["JP"]
        if jp_a.answered_questions > 0 and jp_b.answered_questions > 0:
            diff = abs(jp_a.score_a - jp_b.score_a)
            # J and P often make great project teams (one creates structure, one maintains adaptability)
            jp_compat = 1.0 - (diff * 0.25)
            eval_scores.append(jp_compat)

            if jp_a.dominant_pole == jp_b.dominant_pole and jp_a.dominant_pole != "?":
                strengths.append(f"Shared workflow tempo ({'structured milestones' if jp_a.dominant_pole == 'J' else 'fluid adaptation'})")
            elif jp_a.dominant_pole != "?" and jp_b.dominant_pole != "?":
                dynamics.append("Synergistic execution tempo: structure and forward planning balanced by flexibility")

    if not eval_scores:
        return 0.5, [], []

    final_mbti_score = sum(eval_scores) / len(eval_scores)
    return round(final_mbti_score, 3), strengths, dynamics
