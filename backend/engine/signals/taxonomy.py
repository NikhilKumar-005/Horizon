from schemas.signals import SignalDimension

from engine.signals.taxonomy_secondary import (
    MATURITY_DEFINITIONS,
    REASONING_DEFINITIONS,
    SignalDefinition,
)

REASONING_UNCLEAR_NOTE = (
    "Allowed outcome ('multiple-or-unclear') when stance reasoning is brief, mixed, "
    "or lacks one clear articulated category—never guessed."
)

COPING_DEFINITIONS: dict[str, SignalDefinition] = {
    "alone-first": SignalDefinition(
        dimension="coping",
        value="alone-first",
        label="Alone first",
        definition="Needs solo quiet decompression to settle thoughts before engaging.",
        examples=(
            "When exam pressure hits, I put on headphones and walk alone first.",
            "Give me twenty quiet minutes before asking how the viva went.",
            "Talking right when rattled makes me freeze, so I decompress solo first.",
        ),
    ),
    "talk-it-through": SignalDefinition(
        dimension="coping",
        value="talk-it-through",
        label="Talk it through",
        definition="Processes pressure out loud with a trusted peer to untangle tangled thoughts.",
        examples=(
            "Calling a friend helps me hear what I actually think while talking it out.",
            "Venting over coffee resets my head faster than brooding alone.",
            "I clarify my next step by bouncing messy thoughts off someone close.",
        ),
    ),
    "action-first": SignalDefinition(
        dimension="coping",
        value="action-first",
        label="Action first",
        definition="Lowers acute stress by tackling one small, concrete task immediately.",
        examples=(
            "When finals panic spikes, I tidy my desk and fix one concrete bug.",
            "Doing one practical task beats staring at a ceiling worrying.",
            "Shipping a tiny overdue email drops my overwhelm right away.",
        ),
    ),
    "distraction": SignalDefinition(
        dimension="coping",
        value="distraction",
        label="Healthy distraction",
        definition="Steps briefly into movement, cooking, or music to reset mental perspective.",
        examples=(
            "After brutal critique, I play pickup basketball so my loop shuts off.",
            "Cooking dinner or watching a comedy gives distance to return fresh.",
            "Two hours away from screens resets focus better than staring longer.",
        ),
    ),
    "planning": SignalDefinition(
        dimension="coping",
        value="planning",
        label="Structured planning",
        definition="Calms stress by sorting ambiguity into clear checklists or fallback steps.",
        examples=(
            "Writing every deliverable into a checklist makes the week manageable.",
            "I handle chaos by sorting urgent tasks today from Friday tasks.",
            "Outlining Plan A and Plan B takes tension out of waiting.",
        ),
    ),
    "seeks-support-later": SignalDefinition(
        dimension="coping",
        value="seeks-support-later",
        label="Seeks support later",
        definition="Settles initial emotion privately first, then welcomes calm company afterward.",
        examples=(
            "I process the first wave solo, then text a friend the next afternoon.",
            "Let me absorb tonight and check in with me tomorrow once settled.",
            "After journaling alone, I am ready to talk options together.",
        ),
    ),
}

COMMUNICATION_DEFINITIONS: dict[str, SignalDefinition] = {
    "direct": SignalDefinition(
        dimension="communication",
        value="direct",
        label="Direct",
        definition="Shares thoughts and critique plainly without heavy diplomatic cushioning.",
        examples=(
            "Tell me straight if a slide is weak rather than hinting around it.",
            "I prefer a clear no today over hesitant silence for three days.",
            "Plain candor saves us from guessing what the other meant.",
        ),
    ),
    "gentle": SignalDefinition(
        dimension="communication",
        value="gentle",
        label="Gentle & buffered",
        definition="Prioritizes warm framing and tact so honest feedback lands constructively.",
        examples=(
            "Start with what holds together before critiquing rough drafts.",
            "Warm tone makes it easier for me to stay open during tough notes.",
            "You can disagree firmly while keeping delivery kind.",
        ),
    ),
    "detailed": SignalDefinition(
        dimension="communication",
        value="detailed",
        label="Detailed context",
        definition="Prefers full reasoning, background context, and concrete examples.",
        examples=(
            "Include full context on why the architecture changed, not one line.",
            "I send voice notes with full backstory so nothing feels ambiguous.",
            "Context prevents misunderstandings better than terse pings.",
        ),
    ),
    "brief": SignalDefinition(
        dimension="communication",
        value="brief",
        label="Brief & crisp",
        definition="Favors concise bullet updates and low-noise check-ins between obligations.",
        examples=(
            "Send three brief bullets and the blocker we need to clear.",
            "Walls of text during lab weeks overwhelm me—keep updates short.",
            "A crisp summary beats a thirty-minute status call.",
        ),
    ),
    "written-first": SignalDefinition(
        dimension="communication",
        value="written-first",
        label="Written first",
        definition="Clarifies nuanced points in text or written notes prior to live calls.",
        examples=(
            "Drop an agenda in chat first so I can think before meeting.",
            "Typing a note helps me phrase sensitive points thoughtfully.",
            "Async docs fit cleanly around tight studio schedules.",
        ),
    ),
    "in-person-first": SignalDefinition(
        dimension="communication",
        value="in-person-first",
        label="In-person first",
        definition="Prefers live conversation and voice tone to avoid misread text nuance.",
        examples=(
            "Five minutes talking face to face beats forty texting bubbles.",
            "Hard conversations derail in group chat—let us talk over coffee.",
            "Reading tone in person stops tiny bumps from escalating.",
        ),
    ),
}

CONFLICT_DEFINITIONS: dict[str, SignalDefinition] = {
    "confront-early": SignalDefinition(
        dimension="conflict",
        value="confront-early",
        label="Address early",
        definition="Names friction promptly so small misunderstandings never quietly solidify.",
        examples=(
            "If teammates drift out of sync, I name it early in week two.",
            "Leaving weird tension hanging feels heavier than ten honest minutes.",
            "I bring up crossed wires right after section while memory is fresh.",
        ),
    ),
    "cool-off-then-talk": SignalDefinition(
        dimension="conflict",
        value="cool-off-then-talk",
        label="Cool off then talk",
        definition="Takes a short cooling window before returning calmly to resolve disagreement.",
        examples=(
            "When tempers spike, I pause for an hour and revisit tonight.",
            "I sleep on heated texts once, then talk cleanly the next morning.",
            "A brief breather prevents regrettable sharpness during deadlock.",
        ),
    ),
    "avoid": SignalDefinition(
        dimension="conflict",
        value="avoid",
        label="Step back / avoid",
        definition="Steps back from confrontation or absorbs minor friction when stakes feel low.",
        examples=(
            "If it is minor, I avoid arguing and absorb the small chore myself.",
            "Public group-chat debates make me go quiet till irritation fades.",
            "I pull back briefly when conflict spikes without clear upside.",
        ),
    ),
    "mediate": SignalDefinition(
        dimension="conflict",
        value="mediate",
        label="Translate & mediate",
        definition="Surfaces what competing viewpoints protect and bridges common intent.",
        examples=(
            "When club leads clash, I translate both worries into plain terms.",
            "I bridge between speed urgency and craft polish cleanly.",
            "Asking what outcome both sides need lowers emotional heat.",
        ),
    ),
    "compromise": SignalDefinition(
        dimension="conflict",
        value="compromise",
        label="Practical compromise",
        definition="Seeks rapid, balanced middle ground and concrete trade-offs to move ahead.",
        examples=(
            "We keep your framing on section one and run my chart in section two.",
            "Splitting the difference keeps capstone progress unstuck.",
            "A workable middle trade today beats waiting for unanimity.",
        ),
    ),
}

ORIENTATION_DEFINITIONS: dict[str, SignalDefinition] = {
    "planning": SignalDefinition(
        dimension="orientation",
        value="planning",
        label="Structured planner",
        definition="Feels grounded by advance schedules, checkpoints, and clear sequencing.",
        examples=(
            "I block my whole study week on Sunday so classes stay steady.",
            "Knowing train times and dinner slots before trips calms me down.",
            "Setting internal buffers three days ahead keeps quality intact.",
        ),
    ),
    "adapting": SignalDefinition(
        dimension="orientation",
        value="adapting",
        label="Flexible adapter",
        definition="Stays energized by room to improvise, pivot with evidence, and stay loose.",
        examples=(
            "Over-scheduling a Saturday kills half the fun of exploring.",
            "Once goals feel clear, I adapt day by day as things emerge.",
            "Pivoting mid-stream toward a better hunch energizes me.",
        ),
    ),
    "mixed": SignalDefinition(
        dimension="orientation",
        value="mixed",
        label="Context-dependent mix",
        definition="Plans tightly around shared deadlines while keeping personal space fluid.",
        examples=(
            "Firm milestones on sprints, while club weekends stay unscheduled.",
            "Set the submission buffer early, keep daily craft flexible inside it.",
            "I switch modes cleanly between exam blocks and studio evenings.",
        ),
    ),
}

SIGNAL_TAXONOMY: dict[SignalDimension, dict[str, SignalDefinition]] = {
    "coping": COPING_DEFINITIONS,
    "communication": COMMUNICATION_DEFINITIONS,
    "conflict": CONFLICT_DEFINITIONS,
    "orientation": ORIENTATION_DEFINITIONS,
    "reasoning": REASONING_DEFINITIONS,
    "maturity": MATURITY_DEFINITIONS,
}

ALL_SIGNAL_DIMENSIONS: tuple[SignalDimension, ...] = (
    "coping",
    "communication",
    "conflict",
    "orientation",
    "reasoning",
    "maturity",
)


def is_valid_signal_value(dimension: SignalDimension, value: str) -> bool:
    return value in SIGNAL_TAXONOMY[dimension]


def get_signal_definition(dimension: SignalDimension, value: str) -> SignalDefinition | None:
    return SIGNAL_TAXONOMY[dimension].get(value)


def list_dimension_values(dimension: SignalDimension) -> list[SignalDefinition]:
    return list(SIGNAL_TAXONOMY[dimension].values())
