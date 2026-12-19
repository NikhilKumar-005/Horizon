import re
import unicodedata
from dataclasses import dataclass

_TOKEN_OR_GAP_RE = re.compile(r"[A-Za-z0-9]+(?:[-'][A-Za-z0-9]+)?|[^\sA-Za-z0-9]+|\s+")

_TYPO_AND_SLANG_MAP: dict[str, str] = {
    "frist": "first",
    "seperate": "separate",
    "anxeity": "anxiety",
    "depnds": "depends",
    "txt": "text",
    "morn": "morning",
    "tbh": "honestly",
    "lowkey": "slightly",
    "im": "i am",
    "dont": "don't",
    "cant": "can't",
}


@dataclass(frozen=True, slots=True)
class SpanMapEntry:
    norm_start: int
    norm_end: int
    orig_start: int
    orig_end: int


@dataclass(frozen=True, slots=True)
class NormalizedText:
    raw: str
    normalized: str
    span_map: tuple[SpanMapEntry, ...]

    def to_original_span(self, norm_start: int, norm_end: int) -> tuple[int, int]:
        """Map any character range in `normalized` back onto exact `raw` string offsets."""
        if norm_start >= norm_end or not self.span_map:
            return 0, 0

        orig_start: int | None = None
        orig_end = 0

        for piece in self.span_map:
            if piece.norm_end <= norm_start:
                continue
            if piece.norm_start >= norm_end:
                break
            if orig_start is None:
                # If the match began mid-piece, interpolate safely only when length unchanged
                if (piece.norm_end - piece.norm_start) == (piece.orig_end - piece.orig_start):
                    orig_start = piece.orig_start + max(0, norm_start - piece.norm_start)
                else:
                    orig_start = piece.orig_start
            if (piece.norm_end - piece.norm_start) == (piece.orig_end - piece.orig_start):
                orig_end = piece.orig_start + min(
                    piece.orig_end - piece.orig_start, norm_end - piece.norm_start
                )
            else:
                orig_end = piece.orig_end

        if orig_start is None:
            return 0, 0
        return orig_start, max(orig_start, orig_end)


def normalize_with_offsets(raw_text: str) -> NormalizedText:
    """Normalize punctuation, typos, and shorthand while preserving exact raw offsets."""
    cleaned_unicode = unicodedata.normalize("NFKC", raw_text)
    out_parts: list[str] = []
    spans: list[SpanMapEntry] = []
    norm_cursor = 0

    for match in _TOKEN_OR_GAP_RE.finditer(cleaned_unicode):
        orig_tok = match.group(0)
        orig_start, orig_end = match.span()
        if orig_tok in {"—", "–"}:
            replacement = "; "
        elif orig_tok in {"’", "‘"}:
            replacement = "'"
        elif orig_tok.isspace():
            replacement = " "
        else:
            replacement = _TYPO_AND_SLANG_MAP.get(orig_tok.lower(), orig_tok)

        out_parts.append(replacement)
        norm_end = norm_cursor + len(replacement)
        spans.append(
            SpanMapEntry(
                norm_start=norm_cursor,
                norm_end=norm_end,
                orig_start=orig_start,
                orig_end=orig_end,
            )
        )
        norm_cursor = norm_end

    return NormalizedText(raw=raw_text, normalized="".join(out_parts), span_map=tuple(spans))
