from schemas.signals import AnySignalValue, Signal, SignalDimension
from schemas.student import MbtiAssessmentProfile, MbtiDimension

# Mutually opposing pairs inside a dimension (orthogonal facets like direct+written are compatible)
CONTRADICTION_PAIRS: dict[SignalDimension, tuple[frozenset[str], ...]] = {
    "coping": (
        frozenset({"alone-first", "talk-it-through"}),
        frozenset({"seeks-support-later", "talk-it-through"}),
    ),
    "communication": (
        frozenset({"direct", "gentle"}),
        frozenset({"brief", "detailed"}),
        frozenset({"written-first", "in-person-first"}),
    ),
    "conflict": (
        frozenset({"confront-early", "avoid"}),
        frozenset({"cool-off-then-talk", "confront-early"}),
        frozenset({"mediate", "avoid"}),
    ),
    "orientation": (frozenset({"planning", "adapting"}),),
    "reasoning": (),
    "maturity": (),
}

_VALUE_PLAIN_PHRASE: dict[str, str] = {
    "alone-first": "taking space alone first",
    "talk-it-through": "talking things through out loud",
    "action-first": "tackling one concrete task right away",
    "distraction": "stepping away for a reset",
    "planning": "sorting stress into a structured plan",
    "seeks-support-later": "cooling down alone first, then welcoming support",
    "direct": "direct, unpadded honesty",
    "gentle": "warm, gently buffered framing",
    "detailed": "detailed backstory and full context",
    "brief": "short, crisp updates",
    "written-first": "writing thoughts out first",
    "in-person-first": "talking face to face first",
    "confront-early": "raising tension early",
    "cool-off-then-talk": "cooling off briefly before talking",
    "avoid": "stepping back from confrontation",
    "mediate": "translating and bridging both sides",
    "compromise": "trading practical middle ground",
    "adapting": "keeping plans fluid and adaptable",
    "mixed": "planning tightly when needed and adapting elsewhere",
}


def plain_signal_phrase(value: str) -> str:
    return _VALUE_PLAIN_PHRASE.get(value, value.replace("-", " "))


def extract_mbti_priors(profile: MbtiAssessmentProfile | None) -> list[Signal]:
    """Emit weak non-binding priors from undisputed MBTI-style axes (`weak` only)."""
    if profile is None:
        return []

    priors: list[Signal] = []
    disputed = set(profile.disputed)
    mapping: dict[str, tuple[SignalDimension, AnySignalValue]] = {
        "I": ("coping", "alone-first"),
        "E": ("coping", "talk-it-through"),
        "T": ("communication", "direct"),
        "F": ("communication", "gentle"),
        "J": ("orientation", "planning"),
        "P": ("orientation", "adapting"),
    }

    axes: tuple[MbtiDimension, ...] = ("EI", "TF", "JP")
    for axis in axes:
        dim_res = profile.dims.get(axis)
        if dim_res is None or axis in disputed or dim_res.user_disputed or dim_res.pole == "X":
            continue
        if dim_res.pole not in mapping:
            continue
        dim, val = mapping[dim_res.pole]
        quote = f"MBTI sketch leaned {dim_res.clarity.lower()} toward {dim_res.pole}"
        priors.append(
            Signal(
                dimension=dim,
                value=val,
                strength="weak",
                quote=quote,
                start=0,
                end=len(quote),
                rule_id=f"mbti-prior:{axis}:{dim_res.pole}",
                answer_id=f"mbti:{axis}",
                source="mbti-prior",
            )
        )
    return priors
