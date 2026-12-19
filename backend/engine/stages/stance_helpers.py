import re
from dataclasses import dataclass

from schemas.matching import EvidenceItem, EvidenceSourceRef
from schemas.signals import ProfileSignalAggregation, ReasoningOutcome
from schemas.student import InsightTheme, InsightVisibility, StudentProfile, StudentStance

from engine.signals.extract import extract_signals_batch, is_explicitly_ambiguous_reasoning
from engine.signals.similarity_provider import DEFAULT_RULE_PROVIDER, SimilarityProvider
from engine.stages.text_helpers import tokenize_stage_concepts

_REASONING_THEMES: tuple[re.Pattern[str], ...] = (
    re.compile(r"honest|candor|truth|direct", re.I),
    re.compile(r"trust|safety|loyal|dependab|reliability", re.I),
    re.compile(r"peace|calm|kind|gentle|care|empath", re.I),
    re.compile(r"resent|silent|fester|avoid", re.I),
    re.compile(r"plan|schedule|commit|flexib|spontan|adapt", re.I),
    re.compile(r"goal|ambition|boundar|balance|priorit", re.I),
    re.compile(r"respect|listen|curious|understand|learn|perspective", re.I),
    re.compile(r"humor|debate|challenge|sharp|rigor|idea", re.I),
)

_CURIOUS_RESPECTFUL_RX = re.compile(
    r"curious|respect|listen|understand|learn|context|depends|balance|perspect|grow|care|"
    r"thoughtful|honest|nuance|differently",
    re.IGNORECASE,
)
_HOSTILE_RX = re.compile(
    r"stupid|weak|idiots|win at all costs|crush|always wrong|never listen|pathetic",
    re.IGNORECASE,
)


@dataclass(frozen=True, slots=True)
class ConsentFormattedText:
    text_for_analysis: str
    quote_for_display: str
    visibility: InsightVisibility | None = None


@dataclass(frozen=True, slots=True)
class StanceComparisonOutput:
    aligned_evidence: tuple[EvidenceItem, ...]
    complementary_evidence: tuple[EvidenceItem, ...]
    aligned_score_delta: float
    complementary_score_delta: float


def resolve_consent_field(
    profile: StudentProfile,
    theme: InsightTheme,
    fallback_raw_text: str,
    generic_private_summary: str,
) -> ConsentFormattedText:
    matched = next((item for item in (profile.insights or []) if item.theme == theme), None)
    if matched is None:
        return ConsentFormattedText(
            text_for_analysis=fallback_raw_text,
            quote_for_display=fallback_raw_text,
        )

    analysis = f"{matched.interpretation}. {matched.quote}".strip()
    if matched.visibility == "matching_only":
        return ConsentFormattedText(
            text_for_analysis=analysis,
            quote_for_display=matched.interpretation or generic_private_summary,
            visibility="matching_only",
        )
    return ConsentFormattedText(
        text_for_analysis=analysis,
        quote_for_display=matched.quote,
        visibility="quotable",
    )


def _format_stance_quote(stance: StudentStance) -> tuple[str, InsightVisibility]:
    if stance.visibility == "matching_only":
        return (
            f'Private reflection backing a "{stance.position}" view on "{stance.statement}"',
            "matching_only",
        )
    return f'{stance.position.upper()}: "{stance.reasoning}"', "quotable"


def compute_reasoning_similarity(
    a_text: str,
    b_text: str,
    provider: SimilarityProvider = DEFAULT_RULE_PROVIDER,
) -> float:
    a_tokens = set(tokenize_stage_concepts(a_text))
    b_tokens = tokenize_stage_concepts(b_text)

    token_jaccard = 0.0
    if a_tokens and b_tokens:
        inter = sum(1 for tok in b_tokens if tok in a_tokens)
        union = len(a_tokens | set(b_tokens))
        token_jaccard = inter / union if union > 0 else 0.0

    theme_matches = 0
    theme_total = 0
    for rx in _REASONING_THEMES:
        hit_a = bool(rx.search(a_text))
        hit_b = bool(rx.search(b_text))
        if hit_a or hit_b:
            theme_total += 1
            if hit_a and hit_b:
                theme_matches += 1
    theme_overlap = theme_matches / theme_total if theme_total > 0 else 0.0

    # Respect injected SimilarityProvider band gently if non-default
    provider_bonus = 0.0
    if provider.provider_id != "rule-lexical-v1":
        res = provider.compare_texts(a_text, b_text)
        if res.band == "strong":
            provider_bonus = 0.12
        elif res.band == "moderate":
            provider_bonus = 0.05

    return min(1.0, token_jaccard * 0.55 + theme_overlap * 0.65 + provider_bonus)


def is_curious_respectful_reasoning(text: str, has_maturity_tolerance: bool = False) -> bool:
    if not text.strip() or _HOSTILE_RX.search(text):
        return False
    return has_maturity_tolerance or bool(_CURIOUS_RESPECTFUL_RX.search(text))


def evaluate_stance_pairs(
    anchor: StudentProfile,
    candidate: StudentProfile,
    provider: SimilarityProvider = DEFAULT_RULE_PROVIDER,
    anchor_signals: ProfileSignalAggregation | None = None,
    candidate_signals: ProfileSignalAggregation | None = None,
) -> StanceComparisonOutput:
    """Compare stances by position AND Signal-Engine reasoning categories."""
    aligned_evidence: list[EvidenceItem] = []
    complementary_evidence: list[EvidenceItem] = []
    aligned_delta = 0.0
    complementary_delta = 0.0

    a_stances = anchor.stances or []
    b_stances = candidate.stances or []
    if not a_stances or not b_stances:
        return StanceComparisonOutput((), (), 0.0, 0.0)

    b_by_id = {s.statement_id: s for s in b_stances}
    matched_pairs: list[tuple[StudentStance, StudentStance]] = []
    batch_inputs: list[tuple[str, str]] = []
    use_cached_outcomes = anchor_signals is not None and candidate_signals is not None

    for a_st in a_stances:
        b_st = b_by_id.get(a_st.statement_id)
        if b_st is None:
            continue
        if is_explicitly_ambiguous_reasoning(a_st.reasoning) or is_explicitly_ambiguous_reasoning(
            b_st.reasoning
        ):
            continue
        matched_pairs.append((a_st, b_st))
        if not use_cached_outcomes:
            batch_inputs.append((a_st.reasoning, f"stance:{a_st.statement_id}"))
            batch_inputs.append((b_st.reasoning, f"stance:{b_st.statement_id}"))

    extracted = extract_signals_batch(batch_inputs) if not use_cached_outcomes else []

    def _outcome_and_tolerance(
        stance: StudentStance, agg: ProfileSignalAggregation | None, idx: int
    ) -> tuple[ReasoningOutcome, bool]:
        if agg is not None:
            outcome = agg.stance_reasoning_outcomes.get(
                stance.statement_id, "multiple-or-unclear"
            )
            ans_id = f"stance:{stance.statement_id}"
            has_tol = any(
                sig.answer_id == ans_id
                and sig.dimension == "maturity"
                and sig.value in {"tolerance-of-disagreement", "perspective-taking"}
                for sig in agg.all_signals
            )
            return outcome, has_tol
        ext = extracted[idx]
        has_tol = any(
            sig.dimension == "maturity"
            and sig.value in {"tolerance-of-disagreement", "perspective-taking"}
            for sig in ext.signals
        )
        return ext.reasoning_outcome, has_tol

    for pair_idx, (a_st, b_st) in enumerate(matched_pairs):
        a_quote, a_vis = _format_stance_quote(a_st)
        b_quote, b_vis = _format_stance_quote(b_st)
        a_cat, a_tol = _outcome_and_tolerance(a_st, anchor_signals, pair_idx * 2)
        b_cat, b_tol = _outcome_and_tolerance(b_st, candidate_signals, pair_idx * 2 + 1)

        # If explicitly ambiguous reasoning AND very short, never force a fake deep alignment claim
        both_explicit_same_cat = (
            a_cat not in {"multiple-or-unclear", "other"} and a_cat == b_cat
        )
        sim = compute_reasoning_similarity(a_st.reasoning, b_st.reasoning, provider=provider)

        if a_st.position == b_st.position:
            if both_explicit_same_cat or sim >= 0.25:
                aligned_delta += 0.16
                aligned_evidence.append(
                    EvidenceItem(
                        id=f"st-deep-{anchor.id}-{candidate.id}-{a_st.statement_id}",
                        stage="philosophicalAlignment",
                        section="alignedPerspectives",
                        claim_type="stance-deep-reasoning",
                        kind="positive",
                        band="strong" if both_explicit_same_cat else "moderate",
                        claim=(
                            f'Shared reasoning behind "{a_st.statement}" — '
                            "both arrive there from a similar lived principle."
                        ),
                        from_answers=EvidenceSourceRef(
                            anchor_field=f"Stance ({a_st.position})",
                            anchor_quote=a_quote,
                            anchor_visibility=a_vis,
                            candidate_field=f"Stance ({b_st.position})",
                            candidate_quote=b_quote,
                            candidate_visibility=b_vis,
                        ),
                    )
                )
            else:
                # Same position with different or unclear reasoning = shallow delta, no claim
                aligned_delta += 0.025
            continue

        distinct_opposite = (
            (a_st.position == "agree" and b_st.position == "disagree")
            or (a_st.position == "disagree" and b_st.position == "agree")
            or (a_st.position == "mixed" and b_st.position != "mixed")
            or (b_st.position == "mixed" and a_st.position != "mixed")
        )
        if (
            distinct_opposite
            and is_curious_respectful_reasoning(a_st.reasoning, a_tol)
            and is_curious_respectful_reasoning(b_st.reasoning, b_tol)
        ):
            complementary_delta += 0.14
            complementary_evidence.append(
                EvidenceItem(
                    id=f"st-comp-{anchor.id}-{candidate.id}-{a_st.statement_id}",
                    stage="complementaryDynamics",
                    section="complementaryDynamics",
                    claim_type="stance-productive-contrast",
                    kind="positive",
                    band="moderate",
                    claim=(
                        f'Productive perspective contrast on "{a_st.statement}" — '
                        "differing instincts backed by curious, respectful reasoning."
                    ),
                    from_answers=EvidenceSourceRef(
                        anchor_field=f"Stance ({a_st.position})",
                        anchor_quote=a_quote,
                        anchor_visibility=a_vis,
                        candidate_field=f"Stance ({b_st.position})",
                        candidate_quote=b_quote,
                        candidate_visibility=b_vis,
                    ),
                )
            )

    return StanceComparisonOutput(
        aligned_evidence=tuple(aligned_evidence),
        complementary_evidence=tuple(complementary_evidence),
        aligned_score_delta=min(0.42, aligned_delta),
        complementary_score_delta=min(0.32, complementary_delta),
    )
