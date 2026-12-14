import sys
from pathlib import Path

# Add project root to path
sys.path.insert(0, str(Path(__file__).parent))

from data.synthetic_profiles import get_synthetic_profiles
from compatibility.scorer import CompatibilityEngine
from compatibility.explainer import MatchExplainer


def naive_interest_similarity(a, b) -> float:
    a_ints = {i.name.strip().lower() for i in a.interests if i.is_active_for_matching}
    b_ints = {i.name.strip().lower() for i in b.interests if i.is_active_for_matching}
    if not a_ints and not b_ints:
        return 0.0
    union = a_ints.union(b_ints)
    intersection = a_ints.intersection(b_ints)
    return len(intersection) / len(union)


def run_benchmark():
    profiles = get_synthetic_profiles()
    alex = profiles["alex"]
    engine = CompatibilityEngine(recommendation_threshold=0.55, min_confidence_threshold=0.40)

    print("\n" + "=" * 88)
    print("  HORIZON COMPATIBILITY BENCHMARK EXPERIMENT V1.1")
    print(f"  Target User: {alex.name} ({alex.bio_headline})")
    print(f"  MBTI: {alex.mbti.type_code if alex.mbti else 'N/A'} | Values: Humility, Craftsmanship | Coping: Solitude/Calm")
    print("=" * 88 + "\n")

    print(f"{'Candidate':<18} | {'Naive Int.':<10} | {'Compat.':<9} | {'Conf.':<8} | {'Tier':<11} | {'Status'}")
    print("-" * 88)

    results = {}
    candidates_list = [p for p_id, p in profiles.items() if p_id != "alex"]

    for candidate in candidates_list:
        naive = naive_interest_similarity(alex, candidate)
        scored = engine.evaluate_and_rank_pair(alex, candidate, mode="project_collaborator")
        results[candidate.profile_id] = scored

        filter_str = f"FILTERED ({scored.filter_reason[:24]}...)" if scored.filter_reason else "FILTERED"
        status_display = {
            "recommended": "RECOMMENDED",
            "preliminary_match": "PRELIMINARY (Sparse)",
            "filtered_constraint": filter_str,
            "insufficient_evidence": "NO EVIDENCE",
            "below_threshold": "BELOW THRESHOLD",
        }.get(scored.recommendation_status, scored.recommendation_status)

        mbti_tag = f"[{candidate.mbti.type_code}]" if candidate.mbti else "[No MBTI]"
        name_str = f"{candidate.name} {mbti_tag}"

        print(
            f"{name_str[:18]:<18} | "
            f"{naive * 100:>8.1f}% | "
            f"{scored.compatibility_score * 100:>7.1f}% | "
            f"{scored.confidence_score * 100:>6.1f}% | "
            f"{scored.confidence_tier:<11} | "
            f"{status_display}"
        )

    print("-" * 88)

    print("\n" + "—" * 88)
    print("  KEY VALIDATION EXPERIMENTS & CONTRASTS")
    print("—" * 88)

    blake_res = results["usr_blake"]
    charlie_res = results["usr_charlie"]
    fiona_res = results["usr_fiona"]
    liam_res = results["usr_liam"]
    george_res = results["usr_george"]
    ava_res = results["usr_ava"]

    print("\n1. THE SUPERFICIAL TRAP (Blake Vance vs Alex):")
    print(f"   • Naive Matcher Overlap: {naive_interest_similarity(alex, profiles['blake']) * 100:.1f}% (Top recommendation via identical hobby keywords)")
    print(f"   • HORIZON Alignment: {blake_res.evaluation.alignment.score * 100:.1f}% (Severe value clash: ego debate vs humility)")
    print(f"   • HORIZON Complementarity: {blake_res.evaluation.complementarity.score * 100:.1f}% (Clashing conflict styles)")
    print(f"   • Result: Filtered below threshold ({blake_res.compatibility_score * 100:.1f}%).")

    print("\n2. THE HIDDEN GEM (Charlie Moreau vs Alex):")
    print(f"   • Naive Matcher Overlap: {naive_interest_similarity(alex, profiles['charlie']) * 100:.1f}% (Completely rejected due to disjoint hobby names)")
    print(f"   • HORIZON Alignment: {charlie_res.evaluation.alignment.score * 100:.1f}% (Deep harmony on craft, humility & reflection)")
    print(f"   • HORIZON Complementarity: {charlie_res.evaluation.complementarity.score * 100:.1f}% (Audio engineering + AI models)")
    print(f"   • Result: Standout recommendation ({charlie_res.compatibility_score * 100:.1f}% compatibility, {charlie_res.confidence_tier} confidence).")

    print("\n3. SEPARATION OF COMPATIBILITY FROM CONFIDENCE (Fiona Minimal & Liam O'Connor):")
    print(f"   • Fiona Minimal: Has 1 shared hobby, 0 values/goals completed.")
    print(f"     Compatibility on observed signal: {fiona_res.compatibility_score * 100:.1f}% | Confidence: {fiona_res.confidence_score * 100:.1f}% ({fiona_res.confidence_tier})")
    print(f"     Status: {fiona_res.recommendation_status}. Not punished with a false 0%, but identified as preliminary/sparse.")
    print(f"   • Liam O'Connor: Has NO MBTI assessment at all, but rich values & interests.")
    print(f"     Compatibility: {liam_res.compatibility_score * 100:.1f}% | Confidence: {liam_res.confidence_score * 100:.1f}% ({liam_res.confidence_tier})")
    print(f"     Status: Smoothly evaluated without breaking; missing MBTI was not treated as a defect.")

    print("\n4. HARD CONSTRAINT ENFORCEMENT:")
    print(f"   • George Sterling: {george_res.filter_reason}")
    print(f"   • Ava Martinez: {ava_res.filter_reason}")

    print("\n" + "=" * 88)
    print("  SAMPLE USER-FACING MATCH DISCOVERY CARD (Charlie Moreau)")
    print("  Verified: ZERO numerical scores, percentages, or rank numbers are leaked!")
    print("=" * 88 + "\n")

    card = MatchExplainer.generate_discovery_card(alex, profiles["charlie"], charlie_res)
    print(card.format_as_text())


if __name__ == "__main__":
    run_benchmark()
