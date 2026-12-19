import { evaluateStancePairs, resolveConsentField } from './stanceEvaluator';
import { detectValueAxes, type ValueAxis } from './textAnalysis';
import type { EvidenceItem, StageDiagnostics, StudentProfile } from '../types/horizon';

const AXIS_LABELS: Record<ValueAxis, string> = {
  humility: 'intellectual humility and updating views with evidence',
  craft_rigor: 'patient craftsmanship and verifiable depth',
  human_dignity: 'human dignity and empathy over performance',
  candor_debate: 'direct intellectual candor and sharpening premises',
  reliability: 'dependable follow-through and keeping teammate promises',
  experimentation: 'open experimentation and testing rough prototypes safely',
  hustle_aggression: 'aggressive speed and debate-to-win culture',
};

export function evaluatePhilosophicalAlignment(
  anchor: StudentProfile,
  candidate: StudentProfile
): StageDiagnostics {
  // Incorporate Values + Disagreement insights seamlessly alongside structured values
  const aValConsent = resolveConsentField(
    anchor,
    'Values',
    anchor.values[0] || anchor.conflictStyle,
    'Personal values shared privately'
  );
  const bValConsent = resolveConsentField(
    candidate,
    'Values',
    candidate.values[0] || candidate.conflictStyle,
    'Personal values shared privately'
  );

  const enrichedAnchor: StudentProfile = anchor.insights?.length
    ? {
        ...anchor,
        values: [
          ...anchor.values,
          ...anchor.insights
            .filter((i) => i.theme === 'Values' || i.theme === 'Disagreement')
            .map((i) => `${i.interpretation} ${i.quote}`),
        ],
      }
    : anchor;

  const enrichedCandidate: StudentProfile = candidate.insights?.length
    ? {
        ...candidate,
        values: [
          ...candidate.values,
          ...candidate.insights
            .filter((i) => i.theme === 'Values' || i.theme === 'Disagreement')
            .map((i) => `${i.interpretation} ${i.quote}`),
        ],
      }
    : candidate;

  const aAxes = detectValueAxes(enrichedAnchor);
  const bAxes = detectValueAxes(enrichedCandidate);
  const evidence: EvidenceItem[] = [];

  const aQuietCare = aAxes.includes('humility') || aAxes.includes('human_dignity');
  const bQuietCare = bAxes.includes('humility') || bAxes.includes('human_dignity');
  const valueFriction =
    (aQuietCare && bAxes.includes('hustle_aggression')) ||
    (bQuietCare && aAxes.includes('hustle_aggression'));

  const positiveAxes = aAxes.filter((ax) => ax !== 'hustle_aggression' && bAxes.includes(ax));

  const rxMap: Record<ValueAxis, RegExp> = {
    humility: /humil|uncertain|admit|wrong|ego|counterexample|complex/i,
    craft_rigor: /craft|rigor|precision|verif|patience|fundamentals/i,
    human_dignity: /dignity|empath|inclusive|lived|human|safety|nuance/i,
    candor_debate: /candor|honest|direct|debate|sparring|direct|premise/i,
    reliability: /reliab|promise|commit|depend|show/i,
    experimentation: /experiment|prototype|playful|rough/i,
    hustle_aggression: /winning|aggress/i,
  };

  for (const ax of positiveAxes.slice(0, 2)) {
    const matchedA =
      aValConsent.visibility === 'matching_only'
        ? aValConsent.quoteForDisplay
        : anchor.values.find((v) => rxMap[ax].test(v)) || aValConsent.quoteForDisplay;
    const matchedB =
      bValConsent.visibility === 'matching_only'
        ? bValConsent.quoteForDisplay
        : candidate.values.find((v) => rxMap[ax].test(v)) || bValConsent.quoteForDisplay;

    evidence.push({
      id: `pa-${anchor.id}-${candidate.id}-${ax}`,
      stage: 'philosophicalAlignment',
      section: 'alignedPerspectives',
      kind: 'positive',
      claim: `You both anchor decisions in ${AXIS_LABELS[ax]}.`,
      fromAnswers: {
        anchorField: 'Values',
        anchorQuote: matchedA,
        anchorVisibility: aValConsent.visibility,
        candidateField: 'Values',
        candidateQuote: matchedB,
        candidateVisibility: bValConsent.visibility,
      },
    });
  }

  // Compare stances by BOTH position AND reasoning similarity (never rewarding flat agreement)
  const stanceEval = evaluateStancePairs(anchor, candidate);
  for (const stEv of stanceEval.alignedEvidence.slice(0, 2)) {
    evidence.push(stEv);
  }

  const hasStancePairs = Boolean(anchor.stances?.length && candidate.stances?.length);
  const baseScore =
    positiveAxes.length > 0
      ? Math.min(0.86, 0.3 + positiveAxes.length * 0.2)
      : hasStancePairs
        ? 0.28
        : 0.28;

  let internalScore = Math.min(1, baseScore + stanceEval.alignedScoreDelta);

  if (valueFriction) {
    internalScore = Math.max(0.08, internalScore - 0.55);
    evidence.push({
      id: `pa-friction-${anchor.id}-${candidate.id}`,
      stage: 'philosophicalAlignment',
      section: 'differences',
      kind: 'difference',
      claim:
        'Tension in how fast to push vs. pausing for careful consensus and humility — worth discussing upfront.',
      fromAnswers: {
        anchorField: 'Values',
        anchorQuote: aValConsent.quoteForDisplay,
        anchorVisibility: aValConsent.visibility,
        candidateField: 'Values',
        candidateQuote: bValConsent.quoteForDisplay,
        candidateVisibility: bValConsent.visibility,
      },
    });
  }

  const status = valueFriction
    ? 'Emerging'
    : internalScore >= 0.72
      ? 'Strong'
      : internalScore >= 0.46
        ? 'Solid'
        : 'Emerging';

  const dotLevel = valueFriction
    ? 1
    : internalScore >= 0.74
      ? 4
      : internalScore >= 0.48
        ? 3
        : 2;

  return {
    stage: 'philosophicalAlignment',
    label: '3. Philosophical Alignment',
    status,
    dotLevel,
    summary: valueFriction
      ? 'Core values create tension around pacing and openness under debate.'
      : evidence.some((e) => e.kind === 'positive')
        ? `Aligned principles across ${positiveAxes.length + stanceEval.alignedEvidence.length} grounded values & stance themes.`
        : 'Distinct philosophical stances without strong shared or clashing principles yet.',
    evidenceCount: evidence.length,
    internalScore,
    evidence: evidence.slice(0, 4),
  };
}
