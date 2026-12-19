import re

_CRISIS_PATTERNS: tuple[re.Pattern[str], ...] = (
    re.compile(r"\bkill myself\b", re.IGNORECASE),
    re.compile(r"\bend my life\b", re.IGNORECASE),
    re.compile(r"\bsuicid(?:e|al)\b", re.IGNORECASE),
    re.compile(r"\bself[- ]?harm\b", re.IGNORECASE),
    re.compile(r"\bhurt myself\b", re.IGNORECASE),
    re.compile(r"\bwant to die\b", re.IGNORECASE),
    re.compile(r"\bdon'?t want to live\b", re.IGNORECASE),
    re.compile(r"\bdo not want to live\b", re.IGNORECASE),
    re.compile(r"\bnot worth living\b", re.IGNORECASE),
    re.compile(r"\bending everything tonight\b", re.IGNORECASE),
)


def detect_crisis_signal(text: str) -> bool:
    """Detect self-harm/crisis phrasing strictly for safety routing, never stored as a trait."""
    cleaned = text.strip()
    if not cleaned:
        return False
    return any(pattern.search(cleaned) for pattern in _CRISIS_PATTERNS)
