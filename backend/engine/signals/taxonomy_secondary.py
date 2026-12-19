from dataclasses import dataclass

from schemas.signals import SignalDimension


@dataclass(frozen=True, slots=True)
class SignalDefinition:
    """Single documented taxonomy signal value with 1-line definition and 3 examples."""

    dimension: SignalDimension
    value: str
    label: str
    definition: str
    examples: tuple[str, str, str]
    is_behaviour_marker: bool = False


REASONING_DEFINITIONS: dict[str, SignalDefinition] = {
    "fairness": SignalDefinition(
        dimension="reasoning",
        value="fairness",
        label="Fairness",
        definition="Weighs choices by whether rules, effort, and credit apply equally to all.",
        examples=(
            "Everyone should pull the same weight on a graded group project.",
            "Using the same standard even for close friends keeps things equitable.",
            "Rotating tedious lab cleanup duties makes the semester fairer.",
        ),
    ),
    "harmony": SignalDefinition(
        dimension="reasoning",
        value="harmony",
        label="Harmony",
        definition="Prioritizes preserving group warmth and mutual ease over winning an argument.",
        examples=(
            "I softened my phrasing because keeping the team calm mattered more.",
            "Sometimes letting a minor preference slide keeps the dorm floor livable.",
            "How we leave a talk feeling matters as much as the final choice.",
        ),
    ),
    "efficiency": SignalDefinition(
        dimension="reasoning",
        value="efficiency",
        label="Efficiency",
        definition="Focuses on cutting wasted time, bottlenecks, and friction to reach outcomes.",
        examples=(
            "Splitting slides by owner saves three hours of circular meetings.",
            "If a script automates formatting, we should spend energy elsewhere.",
            "Short async updates beat long check-ins when tasks are clear.",
        ),
    ),
    "autonomy": SignalDefinition(
        dimension="reasoning",
        value="autonomy",
        label="Autonomy",
        definition="Values personal agency and room for people to own their own workflow.",
        examples=(
            "Give me the goal and deadline, then let me pick my own workflow.",
            "Friends should be free to make choices without micromanagement.",
            "I work best in teams that align on goals rather than every step.",
        ),
    ),
    "loyalty": SignalDefinition(
        dimension="reasoning",
        value="loyalty",
        label="Loyalty",
        definition="Centers commitment to specific people or promises even at personal cost.",
        examples=(
            "If my roommate is stranded before an exam, my schedule adjusts.",
            "Standing by people you committed to builds lasting trust.",
            "I do not abandon a club team midway when something shinier appears.",
        ),
    ),
    "growth": SignalDefinition(
        dimension="reasoning",
        value="growth",
        label="Growth",
        definition="Frames choices around stretching discomfort into skill and learning over time.",
        examples=(
            "Early critique stings slightly, yet it is the fastest path to sharpen work.",
            "I picked the harder seminar to actually learn research debugging.",
            "Friends who challenge blind spots help me outgrow stale habits.",
        ),
    ),
    "security": SignalDefinition(
        dimension="reasoning",
        value="security",
        label="Security",
        definition="Prioritizes stability, predictability, and safe buffers against downside risk.",
        examples=(
            "Submitting an evening early removes portal outage panic at midnight.",
            "Having a backup dataset saved us when the lab source stalled.",
            "Clear upfront expectations prevent last-minute exam week surprises.",
        ),
    ),
    "honesty": SignalDefinition(
        dimension="reasoning",
        value="honesty",
        label="Honesty",
        definition="Values transparent truth-telling even when polite dodging feels easier.",
        examples=(
            "I prefer hearing my draft is weak now instead of polite nods.",
            "Disagreeing openly shows you take someone seriously enough to be candid.",
            "Admitting uncertainty beats pretending to know the proof in seminar.",
        ),
    ),
    "curiosity": SignalDefinition(
        dimension="reasoning",
        value="curiosity",
        label="Curiosity",
        definition="Follows unanswered questions, unfamiliar angles, and desire to understand.",
        examples=(
            "I kept asking follow-ups because their framing surprised me.",
            "Building a weekend project to test an odd hunch is half the joy.",
            "I enjoy debates where nobody converts anyone and we explore ideas.",
        ),
    ),
    "duty": SignalDefinition(
        dimension="reasoning",
        value="duty",
        label="Duty",
        definition="Acts from reliability toward an agreed role or promise regardless of mood.",
        examples=(
            "Once my name is on the roster, showing up prepared is non-negotiable.",
            "Writing clear documentation ensures the next lab shift is not stuck.",
            "Keeping standing commitments on tiring Tuesdays builds team trust.",
        ),
    ),
    "other": SignalDefinition(
        dimension="reasoning",
        value="other",
        label="Other articulated reason",
        definition="Captures a named personal principle outside standard categories calmly.",
        examples=(
            "I picked that studio time mainly because natural light helps craft.",
            "My choice came down to aligning around evening library shifts.",
            "I wanted room for serendipity rather than optimizing the evening.",
        ),
    ),
}

MATURITY_DEFINITIONS: dict[str, SignalDefinition] = {
    "perspective-taking": SignalDefinition(
        dimension="maturity",
        value="perspective-taking",
        label="Perspective-taking",
        definition="Explicitly considers how a moment looked or weighed on the other person.",
        is_behaviour_marker=True,
        examples=(
            "I can see why she snapped after pulling two studio shifts in a row.",
            "From their side, my quietness looked distant even when I was tired.",
            "Maybe they pushed hard because the shared grade weighed on them.",
        ),
    ),
    "ownership": SignalDefinition(
        dimension="maturity",
        value="ownership",
        label="Ownership",
        definition="Owns one's share of an oversight or overreaction without shifting blame.",
        is_behaviour_marker=True,
        examples=(
            "My mistake was promising two groups the same night without checking.",
            "I should have flagged the code blocker three days earlier.",
            "I overreacted in chat and owned it the very next morning.",
        ),
    ),
    "repair-after-conflict": SignalDefinition(
        dimension="maturity",
        value="repair-after-conflict",
        label="Repair after conflict",
        definition="Takes concrete follow-up steps after friction to mend rapport cleanly.",
        is_behaviour_marker=True,
        examples=(
            "After rehearsal tension, I checked in over tea the next afternoon.",
            "I apologized for interrupting critique and asked to hear them out.",
            "We talked two days later and reset how we share sprint tasks.",
        ),
    ),
    "boundary-setting": SignalDefinition(
        dimension="maturity",
        value="boundary-setting",
        label="Boundary-setting",
        definition="Communicates clear personal limits on time, capacity, or pace calmly.",
        is_behaviour_marker=True,
        examples=(
            "I told the team I log off after 10pm so I wake clear for lab.",
            "When another favor came in during midterms, I said no early.",
            "I asked for an hour alone to collect thoughts before continuing.",
        ),
    ),
    "asking-for-help": SignalDefinition(
        dimension="maturity",
        value="asking-for-help",
        label="Asking for help",
        definition="Reaches out cleanly to peers or mentors when stuck rather than isolating.",
        is_behaviour_marker=True,
        examples=(
            "When the proof stalled, I asked my lab partner to walk step two.",
            "I reached out to the TA early rather than hiding a broken repo.",
            "Telling my study buddy I was swamped helped us split readings.",
        ),
    ),
    "tolerance-of-disagreement": SignalDefinition(
        dimension="maturity",
        value="tolerance-of-disagreement",
        label="Tolerance of disagreement",
        definition="Maintains mutual respect around differing beliefs without forcing uniformity.",
        is_behaviour_marker=True,
        examples=(
            "We disagreed on grading curves and still grabbed dinner calmly.",
            "I respect friends who pick stability even when I chase risk.",
            "Two people can hold opposite instincts and still collaborate warmly.",
        ),
    ),
}
