import re
from dataclasses import dataclass
from typing import Protocol, runtime_checkable

from schemas.signals import QualitativeBand

_STOPWORDS = frozenset(
    {
        "the",
        "and",
        "for",
        "with",
        "that",
        "this",
        "have",
        "from",
        "into",
        "about",
        "when",
        "just",
        "really",
        "more",
        "than",
        "what",
        "their",
        "they",
        "your",
        "also",
        "very",
        "then",
        "want",
        "like",
        "some",
    }
)


@dataclass(frozen=True, slots=True)
class TextComparisonResult:
    """Qualitative comparison returned by any SimilarityProvider implementation."""

    band: QualitativeBand
    shared_concepts: tuple[str, ...]
    provider_id: str


@runtime_checkable
class SimilarityProvider(Protocol):
    """Protocol boundary allowing a local embedding provider to swap in behind rules."""

    @property
    def provider_id(self) -> str: ...

    def compare_texts(self, text_a: str, text_b: str) -> TextComparisonResult: ...

    def compare_concepts(
        self, items_a: list[str] | tuple[str, ...], items_b: list[str] | tuple[str, ...]
    ) -> TextComparisonResult: ...


def tokenize_concepts(text: str) -> list[str]:
    cleaned = re.sub(r"[^a-z0-9\s-]", " ", text.lower())
    seen: list[str] = []
    seen_set: set[str] = set()
    for token in cleaned.split():
        if len(token) < 3 or token in _STOPWORDS or token in seen_set:
            continue
        seen_set.add(token)
        seen.append(token)
    return seen


def _band_from_overlap(shared_count: int, min_len: int) -> QualitativeBand:
    if min_len <= 0:
        return "insufficient"
    ratio = shared_count / min_len
    if shared_count >= 3 or ratio >= 0.45:
        return "strong"
    if shared_count >= 1 or ratio >= 0.18:
        return "moderate"
    return "weak"


class RuleSimilarityProvider:
    """Default deterministic lexical SimilarityProvider requiring zero model weights."""

    @property
    def provider_id(self) -> str:
        return "rule-lexical-v1"

    def compare_texts(self, text_a: str, text_b: str) -> TextComparisonResult:
        tokens_a = tokenize_concepts(text_a)
        tokens_b = tokenize_concepts(text_b)
        if not tokens_a or not tokens_b:
            return TextComparisonResult(
                band="insufficient",
                shared_concepts=(),
                provider_id=self.provider_id,
            )

        set_b = set(tokens_b)
        shared = tuple(sorted({token for token in tokens_a if token in set_b}))
        band: QualitativeBand = (
            "weak"
            if not shared
            else _band_from_overlap(len(shared), max(min(len(tokens_a), len(tokens_b)), 1))
        )
        return TextComparisonResult(
            band=band,
            shared_concepts=shared,
            provider_id=self.provider_id,
        )

    def compare_concepts(
        self, items_a: list[str] | tuple[str, ...], items_b: list[str] | tuple[str, ...]
    ) -> TextComparisonResult:
        joined_a = " ".join(items_a).strip()
        joined_b = " ".join(items_b).strip()
        if not joined_a or not joined_b:
            return TextComparisonResult(
                band="insufficient",
                shared_concepts=(),
                provider_id=self.provider_id,
            )
        return self.compare_texts(joined_a, joined_b)


DEFAULT_RULE_PROVIDER = RuleSimilarityProvider()
