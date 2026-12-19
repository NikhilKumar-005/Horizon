from schemas.signals import SignalStrength
from spacy.tokens import Doc, Span, Token

_CLAUSE_BREAK_TOKENS = frozenset(
    {";", "but", "though", "however", "whereas", "while", "although", "otherwise"}
)
_NEGATION_WORDS = frozenset({"not", "n't", "never", "no", "cannot", "can't"})
_NEGATIVE_TRIGGERS = frozenset({"hate", "hates", "hated", "dislike", "dislikes", "stop"})
_PAST_WORDS = frozenset({"previously", "formerly"})
_PRESENT_WORDS = frozenset({"now", "lately", "today", "currently"})
_BOOSTER_WORDS = frozenset({"always", "definitely", "immediately", "profoundly"})
_HEDGE_WORDS = frozenset({"sometimes", "maybe", "occasionally", "slightly"})


def get_clause_bounds(doc: Doc, start_i: int, end_i: int) -> tuple[int, int]:
    """Return `(clause_start, clause_end)` token bounds inside the containing sentence."""
    sent = doc[start_i].sent
    clause_start = sent.start
    for idx in range(start_i - 1, sent.start - 1, -1):
        if doc[idx].lower_ in _CLAUSE_BREAK_TOKENS:
            clause_start = idx + 1
            break

    clause_end = sent.end
    for idx in range(end_i, sent.end):
        if doc[idx].lower_ in _CLAUSE_BREAK_TOKENS:
            clause_end = idx
            break

    return clause_start, clause_end


def _has_dep_negation(token: Token, clause_start: int, span_start: int) -> bool:
    for child in token.children:
        if child.dep_ == "neg" and clause_start <= child.i < span_start:
            return True
    return False


def is_span_negated(
    doc: Doc,
    span: Span,
    clause_start: int,
    exempt: bool = False,
) -> bool:
    """Use spaCy dependency negation and local pre-window outside the matched span."""
    if exempt:
        return False

    start_i = span.start
    # Dependency negation on any matched token or its governing verb before the match
    for tok in span:
        if _has_dep_negation(tok, clause_start, start_i):
            return True
    head = span.root.head
    if head.i >= clause_start and _has_dep_negation(head, clause_start, start_i):
        return True

    # Look at immediate tokens strictly before match inside same clause
    window_start = max(clause_start, start_i - 5)
    pre_tokens = [doc[i] for i in range(window_start, start_i)]
    for pre in pre_tokens:
        if pre.lower_ in _NEGATION_WORDS:
            return True
        if pre.lemma_.lower() in _NEGATIVE_TRIGGERS:
            return True
        if pre.lower_ == "stand" and any(
            earlier.lower_ in {"cannot", "can't", "can"} for earlier in pre_tokens
        ):
            return True
        if pre.lower_ == "without" and not any(
            earlier.lower_ in {"never", "not", "don't", "do"} for earlier in pre_tokens
        ):
            return True

    return False


def is_superseded_past_clause(doc: Doc, clause_start: int, clause_end: int) -> bool:
    """Return True when a clause explicitly describes a superseded past habit."""
    lowers = [doc[i].lower_ for i in range(clause_start, clause_end)]
    joined = " ".join(lowers)
    has_present = any(word in _PRESENT_WORDS for word in lowers) or "these days" in joined
    if has_present:
        return False

    has_past = (
        any(word in _PAST_WORDS for word in lowers)
        or "used to" in joined
        or "back in" in joined
        or "years ago" in joined
        or "in the past" in joined
    )
    return has_past


def is_delayed_before_phrase(doc: Doc, span: Span, clause_start: int) -> bool:
    """Return True when a match is introduced by `before` (e.g. `alone first before talking`)."""
    window_start = max(clause_start, span.start - 2)
    return any(doc[i].lower_ == "before" for i in range(window_start, span.start))


def is_conditional_clause(doc: Doc, clause_start: int, clause_end: int) -> bool:
    """Flag signals anchored inside explicit conditional branches (`if`, `unless`, `depending`)."""
    lowers = [doc[i].lower_ for i in range(clause_start, clause_end)]
    joined = " ".join(lowers)
    return (
        "if" in lowers
        or "unless" in lowers
        or "depending on" in joined
    )


def adjust_strength(
    base_weight: str,
    doc: Doc,
    clause_start: int,
    clause_end: int,
) -> SignalStrength:
    """Map rule base weight + hedges/boosters cleanly into weak | moderate | strong."""
    baseline = 1 if base_weight == "weak" else 2
    lowers = [doc[i].lower_ for i in range(clause_start, clause_end)]
    joined = " ".join(lowers)

    if any(word in _HEDGE_WORDS for word in lowers) or "sort of" in joined or "kind of" in joined:
        baseline = max(1, baseline - 1)
    elif (
        any(word in _BOOSTER_WORDS for word in lowers)
        or "right away" in joined
        or "every time" in joined
    ):
        baseline = min(3, baseline + 1)

    if baseline <= 1:
        return "weak"
    if baseline == 2:
        return "moderate"
    return "strong"
