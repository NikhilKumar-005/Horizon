import re
from typing import Literal

from schemas.matching import (
    EvidenceItem,
    EvidenceSourceRef,
    QualitativeStageStatus,
    StageDiagnostics,
)
from schemas.signals import CollaborationRoleTag, QualitativeBand
from schemas.student import LookingForMode, StudentProfile

from engine.signals.scenarios import get_collaboration_role_for_answer
from engine.stages.stance_helpers import resolve_consent_field
from engine.stages.text_helpers import detect_comm_cadence

_STUDY_GOAL_RX = re.compile(r"exam|placement|interview|course|study|problem", re.I)
_PROJECT_GOAL_RX = re.compile(r"build|prototype|co-op|venture|launch|tool", re.I)


def _extract_collab_role(profile: StudentProfile) -> tuple[CollaborationRoleTag, str] | None:
    for ans in profile.scenario_answers or []:
        role = get_collaboration_role_for_answer(ans.scenario_id, ans.option_id)
        if role is not None:
            return role, f"Chose {role} role on {ans.scenario_id}"
    return None


def evaluate_practical_fit(
    anchor: StudentProfile,
    candidate: StudentProfile,
    shared_modes: tuple[LookingForMode, ...],
) -> StageDiagnostics:
    evidence: list[EvidenceItem] = []
    score = 0.3

    shared_windows = [w for w in anchor.availability_windows if w in candidate.availability_windows]
    if shared_windows:
        score += min(0.36, len(shared_windows) * 0.19)
        evidence.append(
            EvidenceItem(
                id=f"pf-win-{anchor.id}-{candidate.id}",
                stage="practicalFit",
                section="practicalReadiness",
                claim_type="availability-overlap",
                kind="practical",
                band="strong" if len(shared_windows) >= 2 else "moderate",
                claim=f"Natural schedule overlap around {' and '.join(shared_windows)}.",
                from_answers=EvidenceSourceRef(
                    anchor_field="Availability",
                    anchor_quote=(
                        ", ".join(anchor.availability_windows) or "Flexible campus schedule"
                    ),
                    candidate_field="Availability",
                    candidate_quote=(
                        ", ".join(candidate.availability_windows) or "Flexible campus schedule"
                    ),
                ),
            )
        )
    elif anchor.availability_windows and candidate.availability_windows:
        evidence.append(
            EvidenceItem(
                id=f"pf-win-diff-{anchor.id}-{candidate.id}",
                stage="practicalFit",
                section="differences",
                claim_type="schedule-mismatch",
                kind="difference",
                band="weak",
                claim=(
                    "Different preferred study/meeting hours — may require scheduling ahead "
                    "across weeks."
                ),
                from_answers=EvidenceSourceRef(
                    anchor_field="Availability",
                    anchor_quote=", ".join(anchor.availability_windows),
                    candidate_field="Availability",
                    candidate_quote=", ".join(candidate.availability_windows),
                ),
            )
        )

    a_comm = resolve_consent_field(
        anchor, "Communication", anchor.communication_style, "Communication cadence noted privately"
    )
    b_comm = resolve_consent_field(
        candidate,
        "Communication",
        candidate.communication_style,
        "Communication cadence noted privately",
    )
    a_cad = detect_comm_cadence(a_comm.text_for_analysis)
    b_cad = detect_comm_cadence(b_comm.text_for_analysis)

    comm_ref = EvidenceSourceRef(
        anchor_field="Communication",
        anchor_quote=a_comm.quote_for_display,
        anchor_visibility=a_comm.visibility,
        candidate_field="Communication",
        candidate_quote=b_comm.quote_for_display,
        candidate_visibility=b_comm.visibility,
    )

    if a_cad == "constant_urgent" or b_cad == "constant_urgent":
        score -= 0.15
        evidence.append(
            EvidenceItem(
                id=f"pf-comm-diff-{anchor.id}-{candidate.id}",
                stage="practicalFit",
                section="differences",
                claim_type="communication-pace-mismatch",
                kind="difference",
                band="weak",
                claim=(
                    "Pace mismatch in messaging expectations "
                    "(constant pings vs. deliberate spacing)."
                ),
                from_answers=comm_ref,
            )
        )
    elif (
        a_cad == b_cad
        or (a_cad == "periodic_deep" and b_cad == "structured_concise")
        or (b_cad == "periodic_deep" and a_cad == "structured_concise")
    ):
        score += 0.24
        evidence.append(
            EvidenceItem(
                id=f"pf-comm-{anchor.id}-{candidate.id}",
                stage="practicalFit",
                section="practicalReadiness",
                claim_type="communication-cadence-fit",
                kind="practical",
                band="strong",
                claim=(
                    "Low-friction communication rhythm that aligns how often and deeply "
                    "you both check in."
                ),
                from_answers=comm_ref,
            )
        )

    same_year_study = (
        "study" in shared_modes
        and anchor.year == candidate.year
        and bool(_STUDY_GOAL_RX.search(" ".join([*anchor.goals, *candidate.goals])))
    )
    mutual_project = (
        "project" in shared_modes
        and any(_PROJECT_GOAL_RX.search(g) for g in anchor.goals)
        and any(_PROJECT_GOAL_RX.search(g) for g in candidate.goals)
    )

    if same_year_study or mutual_project:
        score += 0.18
        evidence.append(
            EvidenceItem(
                id=f"pf-purpose-{anchor.id}-{candidate.id}",
                stage="practicalFit",
                section="practicalReadiness",
                claim_type="purpose-readiness",
                kind="practical",
                band="strong",
                claim=(
                    "Shared project readiness — both explicitly looking to build and ship "
                    "concrete work together."
                    if mutual_project
                    else (
                        "Study accountability timing matches around the same academic stage "
                        "and goals."
                    )
                ),
                from_answers=EvidenceSourceRef(
                    anchor_field="Current goal",
                    anchor_quote=anchor.goals[0] if anchor.goals else "Focused study/project goal",
                    candidate_field="Current goal",
                    candidate_quote=(
                        candidate.goals[0] if candidate.goals else "Focused study/project goal"
                    ),
                ),
            )
        )

    # Collaboration role synergy from situational scenarios when both have sc-11
    a_role = _extract_collab_role(anchor)
    b_role = _extract_collab_role(candidate)
    if a_role is not None and b_role is not None and a_role[0] != b_role[0]:
        score += 0.08
        evidence.append(
            EvidenceItem(
                id=f"pf-role-{anchor.id}-{candidate.id}",
                stage="practicalFit",
                section="practicalReadiness",
                claim_type="collaboration-role-fit",
                kind="practical",
                band="moderate",
                claim=f"Natural team split between {a_role[0]} planning and {b_role[0]} focus.",
                from_answers=EvidenceSourceRef(
                    anchor_field="Collaboration role",
                    anchor_quote=a_role[1],
                    candidate_field="Collaboration role",
                    candidate_quote=b_role[1],
                ),
            )
        )

    internal_score = max(0.08, min(1.0, score))
    status: QualitativeStageStatus = (
        "Strong" if internal_score >= 0.72 else "Solid" if internal_score >= 0.48 else "Emerging"
    )
    band: QualitativeBand = (
        "strong" if status == "Strong" else "moderate" if status == "Solid" else "weak"
    )
    dot_level: Literal[2, 3, 4] = (
        4 if internal_score >= 0.75 else 3 if internal_score >= 0.52 else 2
    )

    return StageDiagnostics(
        stage="practicalFit",
        label="5. Practical Fit",
        status=status,
        band=band,
        dot_level=dot_level,
        summary=(
            f"Practical timing aligns around {', '.join(shared_windows)} with compatible cadence."
            if shared_windows
            else "Shared connection intent established; coordinate calendar windows upfront."
        ),
        evidence_count=len(evidence),
        internal_score=internal_score,
        evidence=tuple(evidence[:3]),
    )
