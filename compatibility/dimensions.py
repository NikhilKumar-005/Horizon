from __future__ import annotations
from typing import Dict, List, Tuple, Any, Optional
from pydantic import BaseModel, Field
from .models import UnifiedProfile, MatchingMode
from .mbti import calculate_mbti_compatibility_signal


class DimensionResult(BaseModel):
    is_evaluated: bool = True
    score: Optional[float] = Field(default=None, ge=0.0, le=1.0)
    details: Dict[str, Any] = Field(default_factory=dict)
    evidence: List[str] = Field(default_factory=list)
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
        i.name.strip().lower(): i for i in a.interests if i.is_active_for_matching
    }
    b_interests = {
        i.name.strip().lower(): i for i in b.interests if i.is_active_for_matching
    }

    evidence = []
    unknowns = []

    if not a_interests and not b_interests:
        return DimensionResult(
            is_evaluated=False,
            score=None,
            unknowns=["Neither user provided interest or hobby information."],
        )

    if not a_interests or not b_interests:
        missing_user = a.name if not a_interests else b.name
        unknowns.append(f"Interest list kept private or uncompleted by {missing_user}.")

    all_keys = set(a_interests.keys()).union(set(b_interests.keys()))
    shared_keys = set(a_interests.keys()).intersection(set(b_interests.keys()))

    intersection_weight = 0.0
    union_weight = 0.0

    for key in all_keys:
        w_a = 0.0
        w_b = 0.0
        if key in a_interests:
            item_a = a_interests[key]
            w_a = item_a.importance * curiosity_mult.get(item_a.curiosity_level, 0.7) * item_a.confidence
        if key in b_interests:
            item_b = b_interests[key]
            w_b = item_b.importance * curiosity_mult.get(item_b.curiosity_level, 0.7) * item_b.confidence

        if key in shared_keys:
            intersection_weight += min(w_a, w_b)
            union_weight += max(w_a, w_b)
            evidence.append(f"Shared interest: {a_interests[key].name}")
        else:
            union_weight += max(w_a, w_b)

    interest_jaccard = (intersection_weight / union_weight) if union_weight > 0 else 0.0

    # Cadence factor (optional)
    cadence_weight = 0.0
    cadence_score = 0.0
    if a.communication and b.communication:
        cadence_score = 1.0 if a.communication.cadence == b.communication.cadence else 0.6
        cadence_weight = 0.2
        interest_weight = 0.8
        score = interest_weight * interest_jaccard + cadence_weight * cadence_score
    else:
        score = interest_jaccard

    score = min(1.0, max(0.0, score))

    return DimensionResult(
        is_evaluated=True,
        score=round(score, 3),
        details={
            "shared_interests_count": len(shared_keys),
            "interest_jaccard": round(interest_jaccard, 3),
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
    unknowns: List[str] = []

    # 1. Values and Philosophy
    a_values = {v.dimension.strip().lower(): v for v in a.values_and_philosophy if v.is_active_for_matching}
    b_values = {v.dimension.strip().lower(): v for v in b.values_and_philosophy if v.is_active_for_matching}
    shared_dims = set(a_values.keys()).intersection(set(b_values.keys()))

    if shared_dims:
        val_scores = []
        for dim in shared_dims:
            val_a = a_values[dim]
            val_b = b_values[dim]
            distance = abs(val_a.stance - val_b.stance)
            dim_align = max(0.0, 1.0 - (distance / 1.5))
            w = (val_a.importance + val_b.importance) / 2.0
            val_scores.append(dim_align * w)
            if dim_align >= 0.7:
                evidence.append(f"Aligned on {dim.replace('_', ' ').title()}: {val_a.summary}")
        if val_scores:
            sub_scores.append((sum(val_scores) / len(val_scores), 0.40))
    else:
        if not a_values and not b_values:
            unknowns.append("No philosophical or personal value statements provided.")
        else:
            unknowns.append("Different philosophical reflection dimensions explored; no direct overlaps to compare.")

    # 2. Goal Category Alignment
    a_goal_cats = {g.category for g in a.goals if g.is_active_for_matching}
    b_goal_cats = {g.category for g in b.goals if g.is_active_for_matching}
    shared_goals = a_goal_cats.intersection(b_goal_cats)

    if a_goal_cats and b_goal_cats:
        goal_score = len(shared_goals) / len(a_goal_cats.union(b_goal_cats))
        sub_scores.append((goal_score, 0.25))
        for g_cat in shared_goals:
            evidence.append(f"Shared ambition domain: {g_cat.replace('_', ' ').title()}")
    elif not a_goal_cats and not b_goal_cats:
        unknowns.append("Goal and aspiration details omitted.")

    # 3. Conflict Style Compatibility
    if a.coping_and_regulation and b.coping_and_regulation:
        cs_a = a.coping_and_regulation.conflict_style.disposition
        cs_b = b.coping_and_regulation.conflict_style.disposition
        if cs_a == cs_b:
            sub_scores.append((1.0, 0.20))
            evidence.append(f"Compatible conflict resolution style: {cs_a.replace('_', ' ')}")
        elif (cs_a == "direct_calm" and cs_b == "deliberative_pause") or (cs_b == "direct_calm" and cs_a == "deliberative_pause"):
            sub_scores.append((0.95, 0.20))
            evidence.append("Balanced and thoughtful conflict resolution approach")
        elif (cs_a == "immediate_confrontation" and cs_b == "gentle_async") or (cs_b == "immediate_confrontation" and cs_a == "gentle_async"):
            sub_scores.append((0.20, 0.20))
            evidence.append("Potential tension in conflict resolution: aggressive debate vs gentle async reflection")
        else:
            sub_scores.append((0.75, 0.20))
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
    unknowns: List[str] = []

    # 1. Skill synergy
    a_offers = set(s.lower() for g in a.goals for s in g.skills_offered if g.is_active_for_matching)
    b_offers = set(s.lower() for g in b.goals for s in g.skills_offered if g.is_active_for_matching)
    a_needs = set(s.lower() for g in a.goals for s in g.complementary_skills_needed if g.is_active_for_matching)
    b_needs = set(s.lower() for g in b.goals for s in g.complementary_skills_needed if g.is_active_for_matching)

    can_eval_skills = (a_needs and b_offers) or (b_needs and a_offers)
    if can_eval_skills:
        a_supplies_b = a_offers.intersection(b_needs)
        b_supplies_a = b_offers.intersection(a_needs)
        total_eval_needs = len(a_needs if b_offers else set()) + len(b_needs if a_offers else set())
        fulfilled = len(a_supplies_b) + len(b_supplies_a)
        skill_score = min(1.0, (fulfilled / total_eval_needs) * 1.5) if total_eval_needs > 0 else 0.5
        sub_scores.append((skill_score, 0.50))

        if a_supplies_b:
            evidence.append(f"Complementary skills: {a.name} offers {', '.join(a_supplies_b)} which matches {b.name}'s goals")
        if b_supplies_a:
            evidence.append(f"Complementary skills: {b.name} offers {', '.join(b_supplies_a)} which matches {a.name}'s goals")
    else:
        unknowns.append("No mutually applicable skill and collaboration goals provided.")

    # 2. Coping and Support Synergy
    if a.coping_and_regulation and b.coping_and_regulation:
        resp_a = a.coping_and_regulation.stress_response.primary_mode
        supp_b = b.coping_and_regulation.desired_support_from_others.primary_style
        resp_b = b.coping_and_regulation.stress_response.primary_mode
        supp_a = a.coping_and_regulation.desired_support_from_others.primary_style

        coping_score = 0.70  # default baseline
        if resp_a == "needs_space_first" and supp_a in ("patient_sounding_board", "space_and_silence"):
            if supp_b in ("patient_sounding_board", "space_and_silence"):
                coping_score = 0.95
                evidence.append("Harmonious stress support: both respect personal processing time before discussion")

        if resp_a == "structured_analysis" and supp_b == "active_problem_solving":
            coping_score = 0.90
            evidence.append("Synergistic problem-solving: analytical planning paired with active execution")

        if resp_a == "needs_space_first" and resp_b == "immediate_dialogue" and supp_b != "patient_sounding_board":
            coping_score = 0.30
            evidence.append("Different pacing under stress: one prefers solitude first while the other seeks immediate dialogue")

        sub_scores.append((coping_score, 0.35))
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
        unknowns=unknowns,
    )


def calculate_practical_fit(a: UnifiedProfile, b: UnifiedProfile) -> DimensionResult:
    """
    Evaluates availability and preferred channels.
    If schedules are omitted, notes as unevaluated.
    """
    sub_scores: List[Tuple[float, float]] = []
    evidence: List[str] = []
    unknowns: List[str] = []

    # Availability windows
    if a.availability and b.availability:
        a_windows = set(a.availability.preferred_windows)
        b_windows = set(b.availability.preferred_windows)
        shared_windows = a_windows.intersection(b_windows)

        if a_windows or b_windows:
            window_score = len(shared_windows) / max(len(a_windows.union(b_windows)), 1)
            sub_scores.append((window_score, 0.50))
            if shared_windows:
                evidence.append(f"Overlapping free time: {', '.join(w.replace('_', ' ') for w in shared_windows)}")
            else:
                evidence.append("Minimal overlapping free time windows")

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
        shared_channels = a_channels.intersection(b_channels)

        if a_channels or b_channels:
            channel_score = len(shared_channels) / max(len(a_channels.union(b_channels)), 1)
            sub_scores.append((channel_score, 0.35))
            if shared_channels:
                evidence.append(f"Shared communication modes: {', '.join(c.replace('_', ' ') for c in shared_channels)}")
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

        if p.interests:
            points += min(1.0, len(p.interests) / 3.0)
        if p.values_and_philosophy:
            points += min(1.0, len(p.values_and_philosophy) / 2.0)
        if p.goals:
            points += min(1.0, len(p.goals) / 1.0)
        if p.coping_and_regulation is not None:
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
    if combined_confidence >= 0.75:
        evidence_notes.append("High confidence: supported by rich, verified profile reflections from both individuals.")
    elif combined_confidence >= 0.45:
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
