from dataclasses import dataclass

from schemas.matching import EvidenceItem, EvidenceSourceRef, StageDiagnostics
from schemas.student import LookingForMode, StudentProfile


@dataclass(frozen=True, slots=True)
class ConstraintsOutcome:
    passed: bool
    shared_modes: tuple[LookingForMode, ...]
    stage: StageDiagnostics
    reason: str | None = None


def evaluate_constraints(
    anchor: StudentProfile,
    candidate: StudentProfile,
    requested_mode: LookingForMode | str = "all",
) -> ConstraintsOutcome:
    if anchor.id == candidate.id:
        return ConstraintsOutcome(
            passed=False,
            shared_modes=(),
            reason="Same student profile",
            stage=StageDiagnostics(
                stage="constraints",
                label="1. Basic Constraints",
                status="Filtered",
                band="insufficient",
                dot_level=0,
                summary="Excluded self-comparison cleanly.",
                evidence_count=0,
                internal_score=0.0,
                evidence=(),
            ),
        )

    if candidate.answered_count < 6:
        return ConstraintsOutcome(
            passed=False,
            shared_modes=(),
            reason=f"{candidate.display_name} has not shared enough reflections yet",
            stage=StageDiagnostics(
                stage="constraints",
                label="1. Basic Constraints",
                status="Filtered",
                band="insufficient",
                dot_level=1,
                summary="Candidate profile still completing onboarding baseline.",
                evidence_count=0,
                internal_score=0.0,
                evidence=(),
            ),
        )

    if anchor.university != candidate.university:
        return ConstraintsOutcome(
            passed=False,
            shared_modes=(),
            reason="Campus boundary mismatch",
            stage=StageDiagnostics(
                stage="constraints",
                label="1. Basic Constraints",
                status="Filtered",
                band="insufficient",
                dot_level=0,
                summary="Both students must belong to the same university network.",
                evidence_count=0,
                internal_score=0.0,
                evidence=(),
            ),
        )

    shared_modes = tuple(mode for mode in anchor.looking_for if mode in candidate.looking_for)
    if requested_mode != "all":
        if requested_mode not in anchor.looking_for or requested_mode not in candidate.looking_for:
            return ConstraintsOutcome(
                passed=False,
                shared_modes=shared_modes,
                reason=f"Both students have not opted into {requested_mode} discovery.",
                stage=StageDiagnostics(
                    stage="constraints",
                    label="1. Basic Constraints",
                    status="Filtered",
                    band="insufficient",
                    dot_level=1,
                    summary=f"Neither side shares the selected {requested_mode} mode.",
                    evidence_count=0,
                    internal_score=0.0,
                    evidence=(),
                ),
            )
    elif not shared_modes:
        return ConstraintsOutcome(
            passed=False,
            shared_modes=(),
            reason="No overlapping connection intent (friend / study / project / conversation).",
            stage=StageDiagnostics(
                stage="constraints",
                label="1. Basic Constraints",
                status="Filtered",
                band="insufficient",
                dot_level=1,
                summary="Looking-for modes do not intersect.",
                evidence_count=0,
                internal_score=0.0,
                evidence=(),
            ),
        )

    mode_list = requested_mode if requested_mode != "all" else ", ".join(shared_modes)
    evidence = (
        EvidenceItem(
            id=f"const-{anchor.id}-${candidate.id}".replace("$", ""),
            stage="constraints",
            section="practicalReadiness",
            claim_type="campus-and-intent-constraints",
            kind="practical",
            band="strong",
            claim=f"Both are active at {anchor.university} and open to {mode_list}.",
            from_answers=EvidenceSourceRef(
                anchor_field="Looking for",
                anchor_quote=", ".join(anchor.looking_for),
                candidate_field="Looking for",
                candidate_quote=", ".join(candidate.looking_for),
            ),
        ),
    )

    return ConstraintsOutcome(
        passed=True,
        shared_modes=shared_modes,
        stage=StageDiagnostics(
            stage="constraints",
            label="1. Basic Constraints",
            status="Passed",
            band="strong",
            dot_level=4,
            summary=f"University boundary verified; open to {mode_list}.",
            evidence_count=1,
            internal_score=1.0,
            evidence=evidence,
        ),
    )
