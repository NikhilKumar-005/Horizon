import re
from dataclasses import dataclass

from schemas.student import StudentProfile

_STOPWORDS = frozenset(
    {
        "about", "across", "after", "along", "also", "always", "among", "and", "another",
        "around", "because", "before", "being", "between", "both", "build", "built", "clean",
        "clear", "comes", "could", "deep", "doing", "each", "early", "else", "even", "every",
        "everyone", "feeling", "find", "first", "focus", "from", "good", "great", "grounded",
        "hard", "having", "helps", "here", "high", "honest", "into", "just", "keep", "keeps",
        "kind", "last", "later", "learn", "less", "like", "likes", "little", "long", "looking",
        "makes", "making", "many", "more", "most", "much", "need", "needs", "never", "only",
        "open", "other", "others", "over", "paired", "part", "people", "person", "places",
        "real", "really", "rather", "right", "same", "share", "shared", "side", "slow",
        "small", "some", "someone", "something", "spend", "steady", "still", "such", "sure",
        "take", "takes", "than", "that", "their", "them", "then", "there", "these", "they",
        "thing", "things", "think", "thinking", "this", "those", "though", "through", "time",
        "together", "turn", "turning", "under", "until", "very", "want", "wants", "ways",
        "well", "what", "when", "where", "which", "while", "with", "without", "work",
        "working", "would", "year", "your", "zero",
    }
)

CONCEPT_GROUPS: dict[str, tuple[str, ...]] = {
    "ml_interpretability": (
        "interpretability", "neural", "machine", "learning", "attention", "circuits",
        "epistemic", "models", "algorithm", "algorithms", "probability", "math", "formal",
        "proof", "logic",
    ),
    "civic_design": (
        "accessibility", "assistive", "screen-reader", "civic", "mutual-aid", "community",
        "inclusive", "participatory", "equitable", "venture", "design", "social", "service",
    ),
    "hardware_craft": (
        "hardware", "robotics", "cnc", "machining", "fabrication", "cad", "physical",
        "ergonomic", "prototyping", "prototypes", "firmware", "sensor", "mechanical", "joinery",
    ),
    "literary_counseling": (
        "literature", "essays", "writing", "narrative", "psychology", "counseling",
        "listening", "cinema", "ethics", "trauma-informed", "poetry", "storytelling",
    ),
    "economics_debate": (
        "economics", "policy", "debate", "sparring", "cooperative", "housing", "marketplace",
        "venture", "strategy", "governance", "fiscal", "fintech", "logistics",
    ),
    "contemplative_hobbies": (
        "ambient", "piano", "synth", "records", "reading", "walks", "tea", "espresso",
        "cycling", "gravel", "running",
    ),
}

VALUE_PATTERNS: dict[str, re.Pattern[str]] = {
    "humility": re.compile(
        r"humil|uncertain|admit|counterexample|changing mind|"
        r"without ego|low-ego|wrong|listen|complex",
        re.IGNORECASE,
    ),
    "craft_rigor": re.compile(
        r"craft|rigor|verif|precision|patience|quiet focus|careful|fundamentals|prepare",
        re.IGNORECASE,
    ),
    "human_dignity": re.compile(
        r"dignity|inclusive|empath|lived|care|safety|patient|healing|nuance|human",
        re.IGNORECASE,
    ),
    "candor_debate": re.compile(
        r"candor|honest|direct|debate|sparring|push back|critique|premise|challenging",
        re.IGNORECASE,
    ),
    "reliability": re.compile(
        r"reliab|commit|promise|show.*up|dependab|follow.*through|practical|fix",
        re.IGNORECASE,
    ),
    "experimentation": re.compile(
        r"experiment|playful|brave|prototype|speculat|sketch|imperfect|curios",
        re.IGNORECASE,
    ),
    "hustle_aggression": re.compile(
        r"winning debates|aggressively first|defending loudly|"
        r"hustle|beat leaderboard|consensus slows",
        re.IGNORECASE,
    ),
}

_SEMANTIC_BRIDGES: tuple[tuple[re.Pattern[str], re.Pattern[str], str], ...] = (
    (
        re.compile(r"interview|human|story|translating|lived|empath|narrative|prototyp", re.I),
        re.compile(r"human|messy|rough|pitch|abstract|story|non-technical", re.I),
        "human framing & storytelling",
    ),
    (
        re.compile(
            r"architect|algorithm|optimization|proof|system|math|financial|data|milestone",
            re.I,
        ),
        re.compile(
            r"architecture|optimization|spreadsheet|financial|checklist|milestone|stress load",
            re.I,
        ),
        "systems & operational structure",
    ),
    (
        re.compile(r"hardware|cad|mechanical|bench|troubleshooting|firm|fabrication", re.I),
        re.compile(r"prototype|mechanical|internals|assistive|hardware|build", re.I),
        "hardware fabrication",
    ),
    (
        re.compile(r"listening|patience|quiet|nuance|empath|boundar", re.I),
        re.compile(r"listen|nuance|patience|rushing|boundar|counter", re.I),
        "attentive patience & depth",
    ),
    (
        re.compile(r"playful|spontaneous|bold|energy|sparring|strategy|framing", re.I),
        re.compile(r"overthink|unpolished|spontaneous|sparring|bold|risk|pitch", re.I),
        "bold creative momentum",
    ),
)


@dataclass(frozen=True, slots=True)
class StrengthGrowthBridge:
    strength_quote: str
    growth_quote: str
    overlap_terms: tuple[str, ...]


def tokenize_stage_concepts(text: str) -> list[str]:
    cleaned = re.sub(r"[^a-z0-9\s-]", " ", text.lower())
    seen: list[str] = []
    seen_set: set[str] = set()
    for part in re.split(r"[\s-]+", cleaned):
        word = part.strip()
        if len(word) < 4 or word in _STOPWORDS or word in seen_set:
            continue
        seen_set.add(word)
        seen.append(word)
    return seen


def extract_semantic_domains(texts: list[str]) -> list[str]:
    joined = " ".join(texts).lower()
    return [domain for domain, words in CONCEPT_GROUPS.items() if any(w in joined for w in words)]


def detect_value_axes(profile: StudentProfile) -> list[str]:
    text = " ".join([*profile.values, *profile.goals, profile.conflict_style])
    return [axis for axis, pattern in VALUE_PATTERNS.items() if pattern.search(text)]


def detect_coping_profile(text: str) -> set[str]:
    modes: set[str] = set()
    needs_space = bool(
        re.search(
            r"alone|space|solit(?:ude|ary)|private|notebook|quiet walk|"
            r"re-read|organize|journal|thirty quiet",
            text,
            re.IGNORECASE,
        )
    )
    if needs_space:
        modes.add("needs_space")

    delayed_talk = bool(re.search(r"before talking", text, re.IGNORECASE))
    talks_out = bool(
        re.search(
            r"out loud|talk.*through|vent|rehearses.*loud|debrief|\btalks?\s+(?:stress|it)\s+out\b",
            text,
            re.IGNORECASE,
        )
    )
    if talks_out and not (needs_space and delayed_talk):
        modes.add("talks_out")

    if re.search(
        r"patient|listen|sounding board|without interrupting|without rushing|"
        r"never rush|breathing room|steady.*space",
        text,
        re.IGNORECASE,
    ):
        modes.add("patient_listener")
    if re.search(r"ride|trail|bench|workout|squash|swim|running|carving|hardware", text, re.I):
        modes.add("physical_reset")
    if re.search(r"confront.*immediately|react on the spot|urgent check-in|pushes", text, re.I):
        modes.add("pushy_urgent")
    return modes


def detect_comm_cadence(text: str) -> str:
    if re.search(r"constant|expecting immediate|all hours|rapid-fire pings", text, re.I):
        return "constant_urgent"
    if re.search(r"expressive|voice memo|spontaneous|lively|whiteboard|brainstorm", text, re.I):
        return "expressive_live"
    if re.search(
        r"concise|agenda|checklist|scheduled|pragmatic|punctual|working session",
        text,
        re.I,
    ):
        return "structured_concise"
    return "periodic_deep"


def detect_strength_growth_bridge(
    provider: StudentProfile, receiver: StudentProfile
) -> StrengthGrowthBridge | None:
    for give_rx, need_rx, tag in _SEMANTIC_BRIDGES:
        s_quote = next((s for s in provider.strengths if give_rx.search(s)), None) or next(
            (g for g in provider.goals if give_rx.search(g)), None
        )
        g_quote = next((g for g in receiver.growth_areas if need_rx.search(g)), None) or next(
            (g for g in receiver.goals if need_rx.search(g)), None
        )
        if s_quote and g_quote:
            return StrengthGrowthBridge(
                strength_quote=s_quote,
                growth_quote=g_quote,
                overlap_terms=(tag,),
            )

    s_tokens = tokenize_stage_concepts(" ".join([*provider.strengths, *provider.goals]))
    g_tokens = set(tokenize_stage_concepts(" ".join([*receiver.growth_areas, *receiver.goals])))
    shared = [tok for tok in s_tokens if tok in g_tokens]
    if shared and provider.strengths and (receiver.growth_areas or receiver.goals):
        return StrengthGrowthBridge(
            strength_quote=provider.strengths[0],
            growth_quote=receiver.growth_areas[0] if receiver.growth_areas else receiver.goals[0],
            overlap_terms=tuple(shared[:2]),
        )
    return None
