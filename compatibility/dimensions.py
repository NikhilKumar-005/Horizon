from __future__ import annotations
from typing import Dict, List, Tuple, Any, Optional
from pydantic import BaseModel, Field
from .models import UnifiedProfile, MatchingMode
from .mbti import calculate_mbti_compatibility_signal
from .constants import HIGH_CONFIDENCE_THRESHOLD, MODERATE_CONFIDENCE_THRESHOLD


def _humanize_slug(slug: str) -> str:
    return slug.replace("_", " ").strip()


class DimensionResult(BaseModel):
    is_evaluated: bool = True
    score: Optional[float] = Field(default=None, ge=0.0, le=1.0)
    details: Dict[str, Any] = Field(default_factory=dict)
    evidence: List[str] = Field(default_factory=list)
    differences: List[str] = Field(default_factory=list)
    unknowns: List[str] = Field(default_factory=list)


class PairEvaluation(BaseModel):
    similarity: DimensionResult
    alignment: DimensionResult
    complementarity: DimensionResult
    practical_fit: DimensionResult
    evidence_confidence: DimensionResult
    hard_constraints_passed: bool = True
    hard_constraint_violations: List[str] = Field(default_factory=list)
    evaluated_dimensions_count: int = 0
    all_unknowns: List[str] = Field(default_factory=list)


def check_hard_constraints(
    a: UnifiedProfile,
    b: UnifiedProfile,
    mode: MatchingMode = "friendship"
) -> Tuple[bool, List[str]]:
    violations = []

    # 0. University constraint (when both profiles specify a university)
    if a.hard_constraints.university and b.hard_constraints.university:
        if a.hard_constraints.university.strip().lower() != b.hard_constraints.university.strip().lower():
            violations.append(
                f"Different university: {a.hard_constraints.university} vs {b.hard_constraints.university}"
            )

    # 1. Location constraints
    # A constraint is only violated if in-person interaction is explicitly required
    # and both profiles have known incompatible locations.
    # Missing optional location fields must NEVER be treated as proof of mismatch!
    in_person_required = a.hard_constraints.must_have_in_person or b.hard_constraints.must_have_in_person

    if in_person_required:
        if a.hard_constraints.city and b.hard_constraints.city:
            if a.hard_constraints.city.strip().lower() != b.hard_constraints.city.strip().lower():
                violations.append(
                    f"Incompatible in-person location requirement: {a.hard_constraints.city} vs {b.hard_constraints.city}"
                )
        if a.hard_constraints.campus and b.hard_constraints.campus:
            if a.hard_constraints.campus.strip().lower() != b.hard_constraints.campus.strip().lower():
                # For study_partner mode, campus mismatch on mandatory in-person is a filter
                if mode == "study_partner":
                    violations.append(
                        f"Different campus requirement for in-person study partner: {a.hard_constraints.campus} vs {b.hard_constraints.campus}"
                    )

    # 1.5 Interaction mode preference conflict when both explicitly conflict
    mode_a = a.hard_constraints.mode_preference
    mode_b = b.hard_constraints.mode_preference
    if {mode_a, mode_b} == {"in_person", "remote"}:
        violations.append(
            f"Incompatible interaction mode preference: {mode_a} vs {mode_b}"
        )

    # 2. Age range constraints (only if both age and target range are explicitly defined)
    if a.hard_constraints.age is not None and b.hard_constraints.target_age_range is not None:
        min_age, max_age = b.hard_constraints.target_age_range
        if not (min_age <= a.hard_constraints.age <= max_age):
            violations.append(f"Age {a.hard_constraints.age} outside target range [{min_age}, {max_age}]")

    if b.hard_constraints.age is not None and a.hard_constraints.target_age_range is not None:
        min_age, max_age = a.hard_constraints.target_age_range
        if not (min_age <= b.hard_constraints.age <= max_age):
            violations.append(f"Age {b.hard_constraints.age} outside target range [{min_age}, {max_age}]")

    return len(violations) == 0, violations


def calculate_similarity(a: UnifiedProfile, b: UnifiedProfile) -> DimensionResult:
    """
    Evaluates shared active interests and communication rhythm.
    If no interests are provided by either profile, records as unevaluated rather than 0%.
    """
    curiosity_mult = {"casual": 0.5, "active_hobby": 0.8, "deep_dive": 1.0}

    a_interests = {
        i.name.strip().lower(): i for i in a.interests if i.is_active_for_matching and i.user_verified
    }
    b_interests = {
        i.name.strip().lower(): i for i in b.interests if i.is_active_for_matching and i.user_verified
    }

    evidence = []
    unknowns = []

    for profile in (a, b):
        unverified_ints = sorted(
            i.name for i in profile.interests if i.is_active_for_matching and not i.user_verified
        )
        if unverified_ints:
            unknowns.append(
                f"Unverified interest signals excluded for {profile.name}: {', '.join(unverified_ints)}."
            )

    if not a_interests and not b_interests:
        return DimensionResult(
            is_evaluated=False,
            score=None,
            unknowns=["Neither user provided interest or hobby information."],
        )

    if not a_interests or not b_interests:
        missing_user = a.name if not a_interests else b.name
        unknowns.append(f"Interest list kept private or uncompleted by {missing_user}.")

    all_keys = sorted(set(a_interests.keys()).union(set(b_interests.keys())))
    shared_keys = set(a_interests.keys()).intersection(set(b_interests.keys()))

    intersection_weight = 0.0
    total_weight_a = 0.0
    total_weight_b = 0.0

    for key in all_keys:
        w_a = 0.0
        w_b = 0.0
        if key in a_interests:
            item_a = a_interests[key]
            w_a = item_a.importance * curiosity_mult.get(item_a.curiosity_level, 0.7) * item_a.confidence
            total_weight_a += w_a
        if key in b_interests:
            item_b = b_interests[key]
            w_b = item_b.importance * curiosity_mult.get(item_b.curiosity_level, 0.7) * item_b.confidence
            total_weight_b += w_b

        if key in shared_keys:
            intersection_weight += min(w_a, w_b)
            evidence.append(f"Shared interest: {_humanize_slug(a_interests[key].name)}")

    min_weight = min(total_weight_a, total_weight_b)
    interest_overlap = (intersection_weight / min_weight) if min_weight > 0 else 0.0

    # Cadence factor (optional)
    cadence_weight = 0.0
    cadence_score = 0.0
    if a.communication and b.communication:
        cadence_score = 1.0 if a.communication.cadence == b.communication.cadence else 0.6
        cadence_weight = 0.2
        interest_weight = 0.8
        score = interest_weight * interest_overlap + cadence_weight * cadence_score
    else:
        score = interest_overlap

    score = min(1.0, max(0.0, score))

    return DimensionResult(
        is_evaluated=True,
        score=round(score, 3),
        details={
            "shared_interests_count": len(shared_keys),
            "interest_overlap": round(interest_overlap, 3),
        },
        evidence=evidence,
        unknowns=unknowns,
    )


def calculate_alignment(a: UnifiedProfile, b: UnifiedProfile) -> DimensionResult:
    """
    Evaluates harmony of values, philosophies, goals, conflict styles, and MBTI decision orientations.
    Renormalizes over available sub-signals.
    """
    sub_scores: List[Tuple[float, float]] = []  # (score, weight)
    evidence: List[str] = []
    differences: List[str] = []
    unknowns: List[str] = []

    # 1. Values and Philosophy
    a_values = {
        v.dimension.strip().lower(): v
        for v in a.values_and_philosophy
        if v.is_active_for_matching and v.user_verified
    }
    b_values = {
        v.dimension.strip().lower(): v
        for v in b.values_and_philosophy
        if v.is_active_for_matching and v.user_verified
    }
    for profile in (a, b):
        unverified_vals = sorted(
            _humanize_slug(v.dimension)
            for v in profile.values_and_philosophy
            if v.is_active_for_matching and not v.user_verified
        )
        if unverified_vals:
            unknowns.append(
                f"Unverified value signals excluded for {profile.name}: {', '.join(unverified_vals)}."
            )

    shared_dims = sorted(set(a_values.keys()).intersection(set(b_values.keys())))

    if shared_dims:
        weighted_sum = 0.0
        weight_total = 0.0
        conf_total = 0.0
        for dim in shared_dims:
            val_a = a_values[dim]
            val_b = b_values[dim]
            distance = abs(val_a.stance - val_b.stance)
            dim_align = max(0.0, 1.0 - (distance / 2.0))
            w = ((val_a.importance * val_a.confidence) + (val_b.importance * val_b.confidence)) / 2.0
            weighted_sum += dim_align * w
            weight_total += w
            conf_total += (val_a.confidence + val_b.confidence) / 2.0
            if dim_align >= 0.7:
                evidence.append(f"You both place weight on {_humanize_slug(dim).title()}")
        if weight_total > 0:
            avg_val_conf = conf_total / len(shared_dims)
            sub_scores.append((weighted_sum / weight_total, 0.40 * avg_val_conf))
    else:
        if not a_values and not b_values:
            unknowns.append("No verified philosophical or personal value statements provided.")
        else:
            unknowns.append("Different philosophical reflection dimensions explored; no direct overlaps to compare.")

    # 2. Goal Category Alignment
    a_goal_cats = {g.category for g in a.goals if g.is_active_for_matching and g.user_verified}
    b_goal_cats = {g.category for g in b.goals if g.is_active_for_matching and g.user_verified}
    for profile in (a, b):
        unverified_goals = sorted(
            g.title for g in profile.goals if g.is_active_for_matching and not g.user_verified
        )
        if unverified_goals:
            unknowns.append(
                f"Unverified goal signals excluded for {profile.name}: {', '.join(unverified_goals)}."
            )
    shared_goals = sorted(a_goal_cats.intersection(b_goal_cats))

    if a_goal_cats and b_goal_cats:
        goal_score = len(shared_goals) / len(a_goal_cats.union(b_goal_cats))
        sub_scores.append((goal_score, 0.25))
        for g_cat in shared_goals:
            evidence.append(f"Shared ambition domain: {_humanize_slug(g_cat).title()}")
    elif not a_goal_cats and not b_goal_cats:
        unknowns.append("Goal and aspiration details omitted.")

    # 3. Conflict Style Compatibility
    if a.coping_and_regulation and b.coping_and_regulation:
        cs_a_obj = a.coping_and_regulation.conflict_style
        cs_b_obj = b.coping_and_regulation.conflict_style
        if not cs_a_obj.user_verified or not cs_b_obj.user_verified:
            unknowns.append("Unverified conflict resolution preference excluded from scoring.")
        else:
            cs_conf = (cs_a_obj.confidence + cs_b_obj.confidence) / 2.0
            cs_a = cs_a_obj.disposition
            cs_b = cs_b_obj.disposition
            if cs_a == cs_b:
                cs_score = 1.0
                evidence.append(f"Compatible conflict resolution style: {_humanize_slug(cs_a)}")
            elif (cs_a == "direct_calm" and cs_b == "deliberative_pause") or (cs_b == "direct_calm" and cs_a == "deliberative_pause"):
                cs_score = 0.95
                evidence.append("Balanced and thoughtful conflict resolution approach")
            elif (cs_a == "immediate_confrontation" and cs_b == "gentle_async") or (cs_b == "immediate_confrontation" and cs_a == "gentle_async"):
                cs_score = 0.20
                differences.append("Potential tension in conflict resolution: aggressive debate vs gentle async reflection")
            else:
                cs_score = 0.75
            if cs_conf > 0:
                sub_scores.append((cs_score, 0.20 * cs_conf))
    else:
        unknowns.append("Conflict resolution preferences not provided.")

    # 4. MBTI Alignment Signal (T/F and S/N dynamics)
    if a.mbti and b.mbti and a.mbti.is_complete and b.mbti.is_complete:
        mbti_score, mbti_strengths, _ = calculate_mbti_compatibility_signal(a.mbti, b.mbti)
        sub_scores.append((mbti_score, 0.15))
        for st in mbti_strengths:
            evidence.append(st)

    if not sub_scores:
        return DimensionResult(
            is_evaluated=False,
            score=None,
            unknowns=unknowns,
        )

    # Renormalize weights
    total_w = sum(w for _, w in sub_scores)
    weighted_score = sum(s * w for s, w in sub_scores) / total_w

    return DimensionResult(
        is_evaluated=True,
        score=round(weighted_score, 3),
        evidence=evidence,
        differences=differences,
        unknowns=unknowns,
    )


def calculate_complementarity(a: UnifiedProfile, b: UnifiedProfile) -> DimensionResult:
    """
    Evaluates constructive differences and synergistic balance:
    - Skill synergy (cross-goal need fulfillment)
    - Stress and support balance (coping synergy)
    - MBTI execution tempo synergy (J vs P / E vs I)
    """
    sub_scores: List[Tuple[float, float]] = []
    evidence: List[str] = []
    differences: List[str] = []
    unknowns: List[str] = []

    # 1. Skill synergy
    a_offers = set(s.lower() for g in a.goals for s in g.skills_offered if g.is_active_for_matching and g.user_verified)
    b_offers = set(s.lower() for g in b.goals for s in g.skills_offered if g.is_active_for_matching and g.user_verified)
    a_needs = set(s.lower() for g in a.goals for s in g.complementary_skills_needed if g.is_active_for_matching and g.user_verified)
    b_needs = set(s.lower() for g in b.goals for s in g.complementary_skills_needed if g.is_active_for_matching and g.user_verified)

    can_eval_skills = (a_needs and b_offers) or (b_needs and a_offers)
    if can_eval_skills:
        a_supplies_b = sorted(a_offers.intersection(b_needs))
        b_supplies_a = sorted(b_offers.intersection(a_needs))
        total_eval_needs = len(a_needs if b_offers else set()) + len(b_needs if a_offers else set())
        fulfilled = len(a_supplies_b) + len(b_supplies_a)
        skill_score = min(1.0, (fulfilled / total_eval_needs) * 1.5) if total_eval_needs > 0 else 0.5
        sub_scores.append((skill_score, 0.50))

        if a_supplies_b:
            skills_text = ", ".join(_humanize_slug(s) for s in a_supplies_b)
            evidence.append(f"Complementary skills: {a.name} offers {skills_text} which matches {b.name}'s goals")
        if b_supplies_a:
            skills_text = ", ".join(_humanize_slug(s) for s in b_supplies_a)
            evidence.append(f"Complementary skills: {b.name} offers {skills_text} which matches {a.name}'s goals")
    else:
        unknowns.append("No mutually applicable skill and collaboration goals provided.")

    # 2. Coping and Support Synergy
    if a.coping_and_regulation and b.coping_and_regulation:
        resp_a_obj = a.coping_and_regulation.stress_response
        supp_b_obj = b.coping_and_regulation.desired_support_from_others
        resp_b_obj = b.coping_and_regulation.stress_response
        supp_a_obj = a.coping_and_regulation.desired_support_from_others

        if not (
            resp_a_obj.user_verified
            and supp_a_obj.user_verified
            and resp_b_obj.user_verified
            and supp_b_obj.user_verified
        ):
            unknowns.append("Unverified stress response or support preference excluded from scoring.")
        else:
            resp_a = resp_a_obj.primary_mode
            supp_b = supp_b_obj.primary_style
            resp_b = resp_b_obj.primary_mode
            supp_a = supp_a_obj.primary_style

            def _eval_coping_direction(
                resp_x: str,
                supp_x: str,
                resp_y: str,
                supp_y: str,
            ) -> Tuple[float, List[str], List[str]]:
                score = 0.70  # default baseline
                dir_strengths: List[str] = []
                dir_diffs: List[str] = []
                if resp_x == "needs_space_first" and supp_x in ("patient_sounding_board", "space_and_silence"):
                    if supp_y in ("patient_sounding_board", "space_and_silence"):
                        score = 0.95
                        dir_strengths.append("Harmonious stress support: both respect personal processing time before discussion")

                if resp_x == "structured_analysis" and supp_y == "active_problem_solving":
                    score = 0.90
                    dir_strengths.append("Synergistic problem-solving: analytical planning paired with active execution")

                if resp_x == "needs_space_first" and resp_y == "immediate_dialogue" and supp_y != "patient_sounding_board":
                    score = 0.30
                    dir_diffs.append("Different pacing under stress: one prefers solitude first while the other seeks immediate dialogue")

                return score, dir_strengths, dir_diffs

            score_ab, str_ab, diff_ab = _eval_coping_direction(resp_a, supp_a, resp_b, supp_b)
            score_ba, str_ba, diff_ba = _eval_coping_direction(resp_b, supp_b, resp_a, supp_a)
            coping_score = (score_ab + score_ba) / 2.0
            for msg in str_ab + str_ba:
                if msg not in evidence:
                    evidence.append(msg)
            for msg in diff_ab + diff_ba:
                if msg not in differences:
                    differences.append(msg)

            coping_conf = (
                resp_a_obj.confidence
                + supp_a_obj.confidence
                + resp_b_obj.confidence
                + supp_b_obj.confidence
            ) / 4.0
            if coping_conf > 0:
                sub_scores.append((coping_score, 0.35 * coping_conf))
    else:
        unknowns.append("Stress response and support preferences kept private or uncompleted.")

    # 3. MBTI Dynamic Synergy (J/P and E/I)
    if a.mbti and b.mbti and a.mbti.is_complete and b.mbti.is_complete:
        _, _, dynamics = calculate_mbti_compatibility_signal(a.mbti, b.mbti)
        if dynamics:
            sub_scores.append((0.85, 0.15))
            for dyn in dynamics:
                evidence.append(dyn)

    if not sub_scores:
        return DimensionResult(
            is_evaluated=False,
            score=None,
            unknowns=unknowns,
        )

    total_w = sum(w for _, w in sub_scores)
    weighted_score = sum(s * w for s, w in sub_scores) / total_w

    return DimensionResult(
        is_evaluated=True,
        score=round(weighted_score, 3),
        evidence=evidence,
        differences=differences,
        unknowns=unknowns,
    )


def calculate_practical_fit(a: UnifiedProfile, b: UnifiedProfile) -> DimensionResult:
    """
    Evaluates availability and preferred channels.
    If schedules are omitted, notes as unevaluated.
    """
    sub_scores: List[Tuple[float, float]] = []
    evidence: List[str] = []
    differences: List[str] = []
    unknowns: List[str] = []

    # Availability windows
    if a.availability and b.availability:
        a_windows = set(a.availability.preferred_windows)
        b_windows = set(b.availability.preferred_windows)
        shared_windows = sorted(a_windows.intersection(b_windows))

        if a_windows or b_windows:
            window_score = len(shared_windows) / max(len(a_windows.union(b_windows)), 1)
            sub_scores.append((window_score, 0.50))
            if shared_windows:
                evidence.append(f"Overlapping free time: {', '.join(_humanize_slug(w) for w in shared_windows)}")
            else:
                differences.append("Minimal overlapping free time windows")

        cap_min = min(a.availability.weekly_hours_capacity, b.availability.weekly_hours_capacity)
        cap_max = max(a.availability.weekly_hours_capacity, b.availability.weekly_hours_capacity)
        cap_ratio = (cap_min / cap_max) if cap_max > 0 else 1.0
        sub_scores.append((cap_ratio, 0.15))
    else:
        unknowns.append("Weekly availability and schedule details omitted.")

    # Communication channels
    if a.communication and b.communication:
        a_channels = set(a.communication.channels)
        b_channels = set(b.communication.channels)
        shared_channels = sorted(a_channels.intersection(b_channels))

        if a_channels or b_channels:
            channel_score = len(shared_channels) / max(len(a_channels.union(b_channels)), 1)
            sub_scores.append((channel_score, 0.35))
            if shared_channels:
                evidence.append(f"Shared communication modes: {', '.join(_humanize_slug(c) for c in shared_channels)}")
    else:
        unknowns.append("Preferred communication channels not specified.")

    if not sub_scores:
        return DimensionResult(
            is_evaluated=False,
            score=None,
            unknowns=unknowns,
        )

    total_w = sum(w for _, w in sub_scores)
    weighted_score = sum(s * w for s, w in sub_scores) / total_w

    return DimensionResult(
        is_evaluated=True,
        score=round(weighted_score, 3),
        evidence=evidence,
        differences=differences,
        unknowns=unknowns,
    )


def calculate_evidence_confidence(
    a: UnifiedProfile,
    b: UnifiedProfile,
    evaluated_dimensions: List[DimensionResult]
) -> DimensionResult:
    """
    Measures depth and reliability of available signals SEPARATELY from compatibility.
    Tracks evidence coverage, assessment completion, and missing information.
    """
    def profile_completeness(p: UnifiedProfile) -> float:
        points = 0.0
        total_possible = 6.0

        verified_interests = [i for i in p.interests if i.is_active_for_matching and i.user_verified]
        verified_values = [v for v in p.values_and_philosophy if v.is_active_for_matching and v.user_verified]
        verified_goals = [g for g in p.goals if g.is_active_for_matching and g.user_verified]

        if verified_interests:
            points += min(1.0, len(verified_interests) / 3.0)
        if verified_values:
            points += min(1.0, len(verified_values) / 2.0)
        if verified_goals:
            points += min(1.0, len(verified_goals) / 1.0)
        if p.coping_and_regulation is not None:
            if (
                p.coping_and_regulation.stress_response.user_verified
                and p.coping_and_regulation.desired_support_from_others.user_verified
                and p.coping_and_regulation.conflict_style.user_verified
            ):
                points += 1.0
        if p.communication is not None:
            points += 0.5
        if p.availability is not None:
            points += 0.5
        if p.mbti is not None and p.mbti.is_complete:
            points += 1.0

        return points / total_possible

    comp_a = profile_completeness(a)
    comp_b = profile_completeness(b)

    # Coverage of dimensions successfully evaluated
    eval_count = sum(1 for d in evaluated_dimensions if d.is_evaluated and d.score is not None)
    coverage_ratio = eval_count / 4.0  # 4 core qualitative dimensions

    combined_confidence = round(0.5 * (comp_a * comp_b) ** 0.5 + 0.5 * coverage_ratio, 3)

    evidence_notes = []
    if combined_confidence >= HIGH_CONFIDENCE_THRESHOLD:
        evidence_notes.append("High confidence: supported by rich, verified profile reflections from both individuals.")
    elif combined_confidence >= MODERATE_CONFIDENCE_THRESHOLD:
        evidence_notes.append("Moderate confidence: based on partial profile signals; discovery will refine with conversation.")
    else:
        evidence_notes.append("Preliminary discovery: significant unknowns exist because profile sections remain private.")

    return DimensionResult(
        is_evaluated=True,
        score=combined_confidence,
        details={
            "completeness_a": round(comp_a, 2),
            "completeness_b": round(comp_b, 2),
            "evaluated_dimensions": eval_count,
        },
        evidence=evidence_notes,
    )


def evaluate_pair(
    a: UnifiedProfile,
    b: UnifiedProfile,
    mode: MatchingMode = "friendship"
) -> PairEvaluation:
    passed, violations = check_hard_constraints(a, b, mode=mode)

    sim = calculate_similarity(a, b)
    align = calculate_alignment(a, b)
    comp = calculate_complementarity(a, b)
    fit = calculate_practical_fit(a, b)

    dimensions_list = [sim, align, comp, fit]
    eval_count = sum(1 for d in dimensions_list if d.is_evaluated and d.score is not None)

    conf = calculate_evidence_confidence(a, b, dimensions_list)

    all_unknowns = []
    for d in dimensions_list:
        all_unknowns.extend(d.unknowns)

    return PairEvaluation(
        similarity=sim,
        alignment=align,
        complementarity=comp,
        practical_fit=fit,
        evidence_confidence=conf,
        hard_constraints_passed=passed,
        hard_constraint_violations=violations,
        evaluated_dimensions_count=eval_count,
        all_unknowns=all_unknowns,
    )
