import json
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal

import spacy
from pydantic import BaseModel, ConfigDict, Field
from schemas.signals import SignalDimension
from spacy.language import Language

from engine.signals.taxonomy import ALL_SIGNAL_DIMENSIONS, is_valid_signal_value

_LEXICON_DIR = Path(__file__).resolve().parents[2] / "data" / "lexicons"


class LexiconEntry(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    id: str
    signal: str
    weight: Literal["weak", "normal"]
    lang: Literal["en", "en-slang"]
    phrases: tuple[str, ...] = ()
    token_patterns: tuple[list[dict[str, Any]], ...] = Field(default=(), alias="tokenPatterns")
    exempt_from_negation: bool = Field(default=False, alias="exemptFromNegation")


class LoadedRule(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    dimension: SignalDimension
    entry: LexiconEntry


@lru_cache(maxsize=1)
def load_nlp() -> Language:
    """Load the pinned spaCy small English pipeline once (NER disabled for throughput)."""
    return spacy.load("en_core_web_sm", disable=["ner"])


@lru_cache(maxsize=1)
def load_lexicons() -> tuple[LoadedRule, ...]:
    rules: list[LoadedRule] = []
    for dimension in ALL_SIGNAL_DIMENSIONS:
        path = _LEXICON_DIR / f"{dimension}.json"
        if not path.exists():
            continue
        raw_list = json.loads(path.read_text(encoding="utf-8"))
        for raw_entry in raw_list:
            entry = LexiconEntry.model_validate(raw_entry)
            if not is_valid_signal_value(dimension, entry.signal):
                raise ValueError(f"Unknown taxonomy value {entry.signal!r} in {path.name}")
            rules.append(LoadedRule(dimension=dimension, entry=entry))
    return tuple(rules)
