from dataclasses import dataclass

from schemas.matching import EvidenceItem, EvidenceSourceRef
from schemas.signals import ProfileSignalAggregation, SignalDimension
from schemas.student import StudentProfile

from engine.stages.stance_helpers import resolve_consent_field
from engine.stages.text_helpers import detect_coping_profile


@dataclass(frozen=True, slots=True)
class ComplementaryPairingSpec:
    """Documented complementary signal pairing (marked heuristic, not proven)."""

    dimension: SignalDimension
    pair: frozenset[str]
    claim_type: str
    claim: str
    caveat: str = "heuristic, not proven"


# Documented cross-student pairings used only alongside concrete profile quotes.
COMPLEMENTARY_PAIRING_TABLE: tuple[ComplementaryPairingSpec, ...] = (
    ComplementaryPairingSpec(
        dimension="coping",
        pair=frozenset({"alone-first", "talk-it-through"}),
        claim_type="coping-balance",
        claim="Gives each other space and prompts — solo settling paired with verbal warmth.",
    ),
    ComplementaryPairingSpec(
        dimension="orientation",
        pair=frozenset({"planning", "adapting"}),
        claim_type="planning-adapting-balance",
        claim="Milestone planner and flexible adapter balance steadiness with creative pivots.",
    ),
    ComplementaryPairingSpec(
        dimension="communication",
        pair=frozenset({"direct", "gentle"}),
        claim_type="comm-candor-warmth-balance",
        claim="Candid directness paired with gentle framing keeps honest feedback constructable.",
    ),
    ComplementaryPairingSpec(
        dimension="conflict",
        pair=frozenset({"confront-early", "cool-off-then-talk"}),
        claim_type="conflict-pacing-balance",
        claim="Surfacing tension early pairs smoothly with brief cooling before deeper talks.",
    ),
)


def evaluate_coping_complement(
    anchor: StudentProfile,
    candidate: StudentProfile,
    evidence: list[EvidenceItem],
) -> float:
    a_cope_res = resolve_consent_field(
        anchor, "Under stress", anchor.coping_style, "Shared privately how they navigate stress"
    )
    b_cope_res = resolve_consent_field(
        candidate,
        "Under stress",
        candidate.coping_style,
        "Shared privately how they navigate stress",
    )
    a_cope = detect_coping_profile(a_cope_res.text_for_analysis)
    b_cope = detect_coping_profile(b_cope_res.text_for_analysis)

    cope_ref = EvidenceSourceRef(
        anchor_field="Under stress",
        anchor_quote=a_cope_res.quote_for_display,
        anchor_visibility=a_cope_res.visibility,
        candidate_field="Under stress",
        candidate_quote=b_cope_res.quote_for_display,
        candidate_visibility=b_cope_res.visibility,
    )

    if "pushy_urgent" in a_cope or "pushy_urgent" in b_cope:
        evidence.append(
            EvidenceItem(
                id=f"comp-push-{anchor.id}-{candidate.id}",
                stage="complementaryDynamics",
                section="differences",
                claim_type="stress-urgency-friction",
                kind="difference",
                band="weak",
                claim=(
                    "Different stress urgency — one pushes immediate confrontation while "
                    "the other prefers calm reflection."
                ),
                from_answers=cope_ref,
            )
        )
        return -0.22

    if "talks_out" in a_cope and "talks_out" in b_cope:
        evidence.append(
            EvidenceItem(
                id=f"comp-talks-{anchor.id}-{candidate.id}",
                stage="complementaryDynamics",
                section="complementaryDynamics",
                claim_type="shared-verbal-processing",
                kind="positive",
                band="strong",
                claim=(
                    "You both steady yourselves by talking stress through out loud rather "
                    "than bottling tension."
                ),
                from_answers=cope_ref,
            )
        )
        return 0.26

    if ("needs_space" in a_cope and "patient_listener" in b_cope) or (
        "needs_space" in b_cope and "patient_listener" in a_cope
    ):
        evidence.append(
            EvidenceItem(
                id=f"comp-listen-{anchor.id}-{candidate.id}",
                stage="complementaryDynamics",
                section="complementaryDynamics",
                claim_type="space-and-patience-balance",
                kind="positive",
                band="strong",
                claim=(
                    "Balanced stress support — patience and listening room align cleanly with "
                    "needing initial quiet space."
                ),
                from_answers=cope_ref,
            )
        )
        return 0.22

    if "needs_space" in a_cope and "needs_space" in b_cope:
        evidence.append(
            EvidenceItem(
                id=f"comp-space-{anchor.id}-{candidate.id}",
                stage="complementaryDynamics",
                section="complementaryDynamics",
                claim_type="mutual-space-respect",
                kind="positive",
                band="moderate",
                claim=(
                    "Mutual respect for solo decompression time before returning to candid "
                    "conversation."
                ),
                from_answers=cope_ref,
            )
        )
        return 0.14

    if ("needs_space" in a_cope and "talks_out" in b_cope) or (
        "needs_space" in b_cope and "talks_out" in a_cope
    ):
        evidence.append(
            EvidenceItem(
                id=f"comp-diff-pace-{anchor.id}-{candidate.id}",
                stage="complementaryDynamics",
                section="differences",
                claim_type="coping-cadence-difference",
                kind="difference",
                band="weak",
                claim=(
                    "Different coping cadence — one recharges alone first while the other "
                    "talks stress out immediately."
                ),
                from_answers=cope_ref,
            )
        )
    return 0.0


def add_signal_table_evidence(
    anchor: StudentProfile,
    candidate: StudentProfile,
    a_agg: ProfileSignalAggregation,
    b_agg: ProfileSignalAggregation,
    evidence: list[EvidenceItem],
) -> float:
    bonus = 0.0
    if not (anchor.scenario_answers or candidate.scenario_answers):
        return 0.0

    for spec in COMPLEMENTARY_PAIRING_TABLE:
        a_dim = a_agg.dimensions.get(spec.dimension)
        b_dim = b_agg.dimensions.get(spec.dimension)
        if a_dim is None or b_dim is None:
            continue
        if a_dim.primary_value is None or b_dim.primary_value is None:
            continue
        if frozenset({str(a_dim.primary_value), str(b_dim.primary_value)}) != spec.pair:
            continue
        if any(e.claim_type == spec.claim_type for e in evidence):
            continue

        a_quote = a_dim.evidence[0].quote if a_dim.evidence else str(a_dim.primary_value)
        b_quote = b_dim.evidence[0].quote if b_dim.evidence else str(b_dim.primary_value)
        bonus += 0.1
        evidence.append(
            EvidenceItem(
                id=f"comp-sig-{anchor.id}-{candidate.id}-{spec.dimension}",
                stage="complementaryDynamics",
                section="complementaryDynamics",
                claim_type=spec.claim_type,
                kind="positive",
                band="moderate",
                claim=spec.claim,
                from_answers=EvidenceSourceRef(
                    anchor_field=spec.dimension.capitalize(),
                    anchor_quote=a_quote,
                    candidate_field=spec.dimension.capitalize(),
                    candidate_quote=b_quote,
                ),
            )
        )
    return min(0.18, bonus)
