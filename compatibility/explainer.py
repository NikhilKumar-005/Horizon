from __future__ import annotations
from typing import List, Optional, Set
from pydantic import BaseModel, Field
from .models import UnifiedProfile
from .scorer import ScoredCandidate


class MatchDiscoveryCard(BaseModel):
    headline: str
    target_name: str
    target_headline: Optional[str] = None
    shared_ground: List[str] = Field(default_factory=list)
    aligned_perspectives: List[str] = Field(default_factory=list)
    complementary_dynamics: List[str] = Field(default_factory=list)
    practical_readiness: List[str] = Field(default_factory=list)
    differences_worth_exploring: List[str] = Field(default_factory=list)
    conversation_starters: List[str] = Field(default_factory=list)
    shared_life_insight: Optional[str] = None
    transparency_note: str

    def format_as_text(self) -> str:
        lines = []
        lines.append("=" * 66)
        lines.append(f"  {self.headline.upper()}")
        lines.append(f"  Featuring: {self.target_name}")
        if self.target_headline:
            lines.append(f"  Focus: {self.target_headline}")
        lines.append("=" * 66)

        if self.shared_ground:
            lines.append("\n🌱 Shared Ground:")
            for item in self.shared_ground:
                lines.append(f"  • {item}")

        if self.aligned_perspectives:
            lines.append("\n🧭 Aligned Perspectives:")
            for item in self.aligned_perspectives:
                lines.append(f"  • {item}")

        if self.complementary_dynamics:
            lines.append("\n⚡ Complementary Dynamics (Where You Balance Each Other):")
            for item in self.complementary_dynamics:
                lines.append(f"  • {item}")

        if self.practical_readiness:
            lines.append("\n🗓️ Practical Readiness:")
            for item in self.practical_readiness:
                lines.append(f"  • {item}")

        if self.differences_worth_exploring:
            lines.append("\n🔍 Differences Worth Exploring:")
            for item in self.differences_worth_exploring:
                lines.append(f"  • {item}")

        if self.shared_life_insight:
            lines.append(f"\n💡 A Lesson Learned They Chose to Share:\n  \"{self.shared_life_insight}\"")

        if self.conversation_starters:
            lines.append("\n💬 Thoughtful Conversation Starters:")
            for idx, starter in enumerate(self.conversation_starters, 1):
                lines.append(f"  {idx}. \"{starter}\"")

        lines.append(f"\n🛡️ Evidence & Transparency:\n  {self.transparency_note}")
        lines.append("=" * 66)
        return "\n".join(lines)


class MatchExplainer:
    """
    Generates human-centered, grounded discovery cards.
    NEVER displays numerical percentages, internal rank metrics, or false claims.
    """

    @staticmethod
    def generate_discovery_card(
        user: UnifiedProfile,
        candidate: UnifiedProfile,
        scored: ScoredCandidate,
        candidate_hidden_sections: Optional[Set[str]] = None,
    ) -> MatchDiscoveryCard:
        eval_res = scored.evaluation
        hidden = candidate_hidden_sections or set()

        is_rejected = scored.recommendation_status in (
            "filtered_constraint",
            "below_threshold",
            "not_opted_in",
        )

        # 1. Headline
        mode_titles = {
            "friendship": "A Person Worth Getting to Know",
            "project_collaborator": "A Potential Project Partner Worth Exploring",
            "study_partner": "A Focused Study Companion",
            "creative_partner": "A Creative Collaborator",
            "professional_networking": "A Thoughtful Mutual Connection",
        }
        if is_rejected:
            headline = "Not recommended for this mode"
        else:
            headline = mode_titles.get(scored.matching_mode, "A Connection Worth Exploring")
            if scored.confidence_tier == "preliminary":
                headline += " (Preliminary Discovery)"

        # 2. Shared Ground (Interests)
        shared_ground = []
        if "interests" not in hidden:
            for ev in eval_res.similarity.evidence:
                shared_ground.append(ev)

        # 3. Aligned Perspectives (Values, Goals, MBTI alignment)
        aligned_perspectives = []
        for ev in eval_res.alignment.evidence:
            if "values_and_philosophy" in hidden and ev.startswith("You both place weight on"):
                continue
            if "goals" in hidden and ev.startswith("Shared ambition domain:"):
                continue
            if "coping_and_regulation" in hidden and (
                ev.startswith("Compatible conflict resolution style:")
                or ev.startswith("Balanced and thoughtful conflict resolution approach")
            ):
                continue
            if "mbti" in hidden and (
                ev.startswith("Mutual introversion preference:")
                or ev.startswith("Mutual extraversion preference:")
                or ev.startswith("Shared intuitive focus:")
                or ev.startswith("Shared sensing focus:")
                or ev.startswith("Aligned decision-making orientation")
                or ev.startswith("Shared workflow tempo")
            ):
                continue
            aligned_perspectives.append(ev)

        # 4. Complementary Dynamics (Skills, Support synergies)
        complementary_dynamics = []
        for ev in eval_res.complementarity.evidence:
            if "goals" in hidden and ev.startswith("Complementary skills:"):
                continue
            if "coping_and_regulation" in hidden and (
                ev.startswith("Harmonious stress support:")
                or ev.startswith("Synergistic problem-solving:")
            ):
                continue
            if "mbti" in hidden and (
                ev.startswith("Complementary social energy:")
                or ev.startswith("Bridging perspectives:")
                or ev.startswith("Complementary decision styles:")
                or ev.startswith("Synergistic execution tempo:")
            ):
                continue
            complementary_dynamics.append(ev)

        # 5. Practical Readiness
        practical_readiness = []
        for ev in eval_res.practical_fit.evidence:
            if "availability" in hidden and ev.startswith("Overlapping free time:"):
                continue
            if "communication" in hidden and ev.startswith("Shared communication modes:"):
                continue
            practical_readiness.append(ev)

        # 6. Differences Worth Exploring (dimension tensions + profile nuances)
        differences_worth_exploring = []
        for dim_res in (
            eval_res.similarity,
            eval_res.alignment,
            eval_res.complementarity,
            eval_res.practical_fit,
        ):
            for diff in dim_res.differences:
                if "coping_and_regulation" in hidden and (
                    diff.startswith("Potential tension in conflict resolution:")
                    or diff.startswith("Different pacing under stress:")
                ):
                    continue
                if "availability" in hidden and diff.startswith("Minimal overlapping free time"):
                    continue
                if diff not in differences_worth_exploring:
                    differences_worth_exploring.append(diff)

        # Coping nuances
        if "coping_and_regulation" not in hidden and user.coping_and_regulation and candidate.coping_and_regulation:
            resp_a = user.coping_and_regulation.stress_response.primary_mode
            resp_b = candidate.coping_and_regulation.stress_response.primary_mode
            if resp_a != resp_b:
                mode_desc = {
                    "needs_space_first": "prefers stepping back to process privately before talking",
                    "immediate_dialogue": "values talking through challenges as they occur",
                    "structured_analysis": "organizes problems methodically",
                    "distraction_action": "resets through physical activity and action",
                }
                desc_a = mode_desc.get(resp_a, resp_a.replace("_", " "))
                desc_b = mode_desc.get(resp_b, resp_b.replace("_", " "))
                differences_worth_exploring.append(
                    f"Different stress processing styles: You tend to {desc_a}, while {candidate.name} {desc_b}."
                )

        # Communication directness
        if "communication" not in hidden and user.communication and candidate.communication:
            dir_a = user.communication.directness
            dir_b = candidate.communication.directness
            if dir_a != dir_b:
                differences_worth_exploring.append(
                    f"Different conversational directness: {dir_a.replace('_', ' ')} vs {dir_b.replace('_', ' ')}."
                )

        # MBTI preference differences when both are complete
        if "mbti" not in hidden and user.mbti and candidate.mbti and user.mbti.is_complete and candidate.mbti.is_complete:
            # Check J vs P
            jp_a = user.mbti.dimension_scores.get("JP")
            jp_b = candidate.mbti.dimension_scores.get("JP")
            if jp_a and jp_b and jp_a.dominant_pole != jp_b.dominant_pole and jp_a.dominant_pole not in ("?", "X") and jp_b.dominant_pole not in ("?", "X"):
                differences_worth_exploring.append(
                    f"Workflow style: One leans toward structured milestones ({jp_a.dominant_pole if jp_a.dominant_pole == 'J' else jp_b.dominant_pole}), while the other brings adaptive flexibility ({'P'})."
                )

        # 7. Thoughtful Conversation Starters (only grounded in real inputs, omitted when not recommended)
        starters = []
        if not is_rejected:
            # Derived from shared interests
            if "interests" not in hidden:
                shared_ints = sorted(
                    [
                        i.name
                        for i in user.interests
                        if i.is_active_for_matching
                        and i.user_verified
                        and any(
                            ci.name.lower() == i.name.lower() and ci.is_active_for_matching and ci.user_verified
                            for ci in candidate.interests
                        )
                    ],
                    key=str.lower,
                )
                if shared_ints:
                    topic = shared_ints[0].replace("_", " ")
                    starters.append(f"What got you genuinely hooked on {topic} recently?")

            # Derived from aligned values
            if "values_and_philosophy" not in hidden:
                shared_values = sorted(
                    [
                        v.dimension
                        for v in user.values_and_philosophy
                        if v.is_active_for_matching
                        and v.user_verified
                        and any(
                            cv.dimension.lower() == v.dimension.lower()
                            and cv.is_active_for_matching
                            and cv.user_verified
                            for cv in candidate.values_and_philosophy
                        )
                    ],
                    key=str.lower,
                )
                if shared_values:
                    val_dim = shared_values[0].replace("_", " ")
                    starters.append(f"I noticed we both think about {val_dim}—what's an assumption in that area you recently reconsidered?")

            # Derived from complementary goals/skills
            if "goals" not in hidden:
                a_needs = [s.lower() for g in user.goals for s in g.complementary_skills_needed if g.is_active_for_matching and g.user_verified]
                b_offers = [s.lower() for g in candidate.goals for s in g.skills_offered if g.is_active_for_matching and g.user_verified]
                overlap_skill = sorted(set(a_needs).intersection(set(b_offers)))
                if overlap_skill:
                    skill = overlap_skill[0].replace("_", " ")
                    starters.append(f"I saw your background in {skill}. What's the most rewarding challenge you've tackled with it?")

            if not starters:
                starters.append("What is a current project, question, or curiosity that keeps you energized?")

        # 8. Shared Life Lesson (only if user consented to share and section is visible)
        shared_lesson = None
        if "life_lessons" not in hidden:
            for lesson in candidate.life_lessons:
                if lesson.share_with_matches:
                    shared_lesson = lesson.lesson
                    break

        # 9. Transparency Note
        transparency_notes = eval_res.evidence_confidence.evidence
        base_note = (transparency_notes[0] if transparency_notes else "Based on verified profile signals.").replace("_", " ")
        if scored.unknowns:
            base_note += f" (Note: {len(scored.unknowns)} profile aspect(s) were kept private)."

        return MatchDiscoveryCard(
            headline=headline,
            target_name=candidate.name,
            target_headline=candidate.bio_headline,
            shared_ground=shared_ground,
            aligned_perspectives=aligned_perspectives,
            complementary_dynamics=complementary_dynamics,
            practical_readiness=practical_readiness,
            differences_worth_exploring=differences_worth_exploring,
            conversation_starters=starters[:3],
            shared_life_insight=shared_lesson,
            transparency_note=base_note,
        )
