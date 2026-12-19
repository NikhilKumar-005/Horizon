import re
from dataclasses import dataclass
from functools import lru_cache

from schemas.signals import AnySignalValue, ReasoningOutcome, Signal, SignalDimension
from spacy.matcher import Matcher, PhraseMatcher
from spacy.tokens import Doc, Span

from engine.signals.crisis import detect_crisis_signal
from engine.signals.lexicons import LoadedRule, load_lexicons, load_nlp
from engine.signals.modifiers import (
    adjust_strength,
    get_clause_bounds,
    is_conditional_clause,
    is_delayed_before_phrase,
    is_span_negated,
    is_superseded_past_clause,
)
from engine.signals.normalize import normalize_with_offsets

_STRENGTH_ORDER = {"weak": 1, "moderate": 2, "strong": 3}

_AMBIGUOUS_REASONING_RE = re.compile(
    r"\b(?:could swing either way|hard to name one|both .{0,30} matter|"
    r"balanced enough in the moment|hard to pick one)\b",
    re.IGNORECASE,
)


@dataclass(frozen=True, slots=True)
class ExtractionResult:
    crisis_triggered: bool
    signals: tuple[Signal, ...]
    reasoning_outcome: ReasoningOutcome


class _CompiledSignalMatcher:
    def __init__(self) -> None:
        self.nlp = load_nlp()
        self.phrase_matcher = PhraseMatcher(self.nlp.vocab, attr="LOWER")
        self.token_matcher = Matcher(self.nlp.vocab)
        self.rules_by_id: dict[str, LoadedRule] = {}

        for loaded in load_lexicons():
            rule = loaded.entry
            self.rules_by_id[rule.id] = loaded
            if rule.phrases:
                patterns = [self.nlp.make_doc(phrase) for phrase in rule.phrases]
                self.phrase_matcher.add(rule.id, patterns)
            if rule.token_patterns:
                self.token_matcher.add(rule.id, list(rule.token_patterns))

    def find_matches(self, doc: Doc) -> list[tuple[LoadedRule, Span]]:
        hits: list[tuple[LoadedRule, Span]] = []
        for match_id, start, end in self.phrase_matcher(doc):
            rule_key = self.nlp.vocab.strings[match_id]
            hits.append((self.rules_by_id[rule_key], doc[start:end]))
        for match_id, start, end in self.token_matcher(doc):
            rule_key = self.nlp.vocab.strings[match_id]
            hits.append((self.rules_by_id[rule_key], doc[start:end]))
        return hits


@lru_cache(maxsize=1)
def _get_matcher() -> _CompiledSignalMatcher:
    return _CompiledSignalMatcher()


def _dedupe_and_resolve(candidates: list[Signal], raw_text: str) -> list[Signal]:
    by_key: dict[tuple[SignalDimension, AnySignalValue], Signal] = {}
    for sig in candidates:
        key = (sig.dimension, sig.value)
        prev = by_key.get(key)
        if prev is None:
            by_key[key] = sig
            continue
        better_strength = _STRENGTH_ORDER[sig.strength] > _STRENGTH_ORDER[prev.strength]
        same_strength_longer = (
            _STRENGTH_ORDER[sig.strength] == _STRENGTH_ORDER[prev.strength]
            and len(sig.quote) > len(prev.quote)
        )
        if better_strength or same_strength_longer:
            by_key[key] = sig

    resolved = list(by_key.values())
    coping_values = {s.value for s in resolved if s.dimension == "coping"}
    if "seeks-support-later" in coping_values and "alone-first" in coping_values:
        resolved = [
            s for s in resolved if not (s.dimension == "coping" and s.value == "alone-first")
        ]

    orient_values = {s.value for s in resolved if s.dimension == "orientation"}
    if "mixed" in orient_values:
        resolved = [
            s
            for s in resolved
            if not (s.dimension == "orientation" and s.value in {"planning", "adapting"})
        ]

    if _AMBIGUOUS_REASONING_RE.search(raw_text):
        resolved = [s for s in resolved if s.dimension != "reasoning"]

    # Drop shorter cross-dimension coping echoes strictly contained inside a longer conflict span
    conflict_spans = [(s.start, s.end) for s in resolved if s.dimension == "conflict"]
    resolved = [
        s
        for s in resolved
        if not (
            s.dimension == "coping"
            and any(
                c_s <= s.start and s.end <= c_e and (c_e - c_s) > (s.end - s.start)
                for c_s, c_e in conflict_spans
            )
        )
    ]

    resolved.sort(key=lambda item: (item.start, item.dimension, item.rule_id))
    return resolved


def is_explicitly_ambiguous_reasoning(raw_text: str) -> bool:
    """Return True when stance reasoning explicitly expresses mixed or unclear motivation."""
    return bool(_AMBIGUOUS_REASONING_RE.search(raw_text))


def classify_reasoning_outcome(signals: list[Signal], raw_text: str) -> ReasoningOutcome:
    """Resolve stance reasoning category, explicitly preserving `multiple-or-unclear`."""
    if is_explicitly_ambiguous_reasoning(raw_text):
        return "multiple-or-unclear"

    reasoning_vals = {
        str(sig.value) for sig in signals if sig.dimension == "reasoning" and sig.value != "other"
    }
    if len(reasoning_vals) > 1:
        return "multiple-or-unclear"
    if len(reasoning_vals) == 1:
        val = next(iter(reasoning_vals))
        return val  # type: ignore[return-value]

    other_vals = [sig for sig in signals if sig.dimension == "reasoning" and sig.value == "other"]
    if other_vals:
        return "other"
    return "multiple-or-unclear"


def _extract_from_doc(
    text: str, answer_id: str, doc: Doc, norm_offsets: object, matcher: _CompiledSignalMatcher
) -> ExtractionResult:
    from engine.signals.normalize import NormalizedText

    assert isinstance(norm_offsets, NormalizedText)
    emitted: list[Signal] = []
    for loaded_rule, span in matcher.find_matches(doc):
        clause_start, clause_end = get_clause_bounds(doc, span.start, span.end)
        if is_superseded_past_clause(doc, clause_start, clause_end):
            continue
        if is_span_negated(
            doc, span, clause_start, exempt=loaded_rule.entry.exempt_from_negation
        ):
            continue
        if (
            loaded_rule.dimension == "coping"
            and loaded_rule.entry.signal == "talk-it-through"
            and is_delayed_before_phrase(doc, span, clause_start)
        ):
            continue

        orig_start, orig_end = norm_offsets.to_original_span(span.start_char, span.end_char)
        quote = text[orig_start:orig_end]
        if not quote.strip():
            continue

        strength = adjust_strength(loaded_rule.entry.weight, doc, clause_start, clause_end)
        context_dep = is_conditional_clause(doc, clause_start, clause_end)

        emitted.append(
            Signal(
                dimension=loaded_rule.dimension,
                value=loaded_rule.entry.signal,
                strength=strength,
                quote=quote,
                start=orig_start,
                end=orig_end,
                rule_id=loaded_rule.entry.id,
                answer_id=answer_id,
                source="text",
                context_dependent=context_dep,
                present=True if loaded_rule.dimension == "maturity" else None,
            )
        )

    deduped = _dedupe_and_resolve(emitted, text)
    outcome = classify_reasoning_outcome(deduped, text)
    return ExtractionResult(
        crisis_triggered=False,
        signals=tuple(deduped),
        reasoning_outcome=outcome,
    )


def extract_signals(text: str, answer_id: str = "free_text") -> ExtractionResult:
    """Run spaCy + lexicon signal extraction with strict evidence spans and safety routing."""
    if not text.strip():
        return ExtractionResult(
            crisis_triggered=False,
            signals=(),
            reasoning_outcome="multiple-or-unclear",
        )

    if detect_crisis_signal(text):
        return ExtractionResult(
            crisis_triggered=True,
            signals=(),
            reasoning_outcome="multiple-or-unclear",
        )

    matcher = _get_matcher()
    norm = normalize_with_offsets(text)
    doc = matcher.nlp(norm.normalized)
    return _extract_from_doc(text, answer_id, doc, norm, matcher)


def extract_signals_batch(items: list[tuple[str, str]]) -> list[ExtractionResult]:
    """Batch-extract multiple `(text, answer_id)` pairs via spaCy `nlp.pipe`."""
    if not items:
        return []
    matcher = _get_matcher()
    results: list[ExtractionResult | None] = [None] * len(items)
    pipe_indices: list[int] = []
    pipe_texts: list[str] = []
    pipe_norms: list[object] = []

    for idx, (text, _ans_id) in enumerate(items):
        if not text.strip():
            results[idx] = ExtractionResult(False, (), "multiple-or-unclear")
            continue
        if detect_crisis_signal(text):
            results[idx] = ExtractionResult(True, (), "multiple-or-unclear")
            continue
        norm = normalize_with_offsets(text)
        pipe_indices.append(idx)
        pipe_texts.append(norm.normalized)
        pipe_norms.append(norm)

    if pipe_texts:
        for batch_i, doc in enumerate(matcher.nlp.pipe(pipe_texts, batch_size=32)):
            orig_idx = pipe_indices[batch_i]
            raw_text, answer_id = items[orig_idx]
            results[orig_idx] = _extract_from_doc(
                raw_text, answer_id, doc, pipe_norms[batch_i], matcher
            )

    return [item for item in results if item is not None]
