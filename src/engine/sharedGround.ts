import { extractSemanticDomains, tokenizeConcepts } from './textAnalysis';
import type { EvidenceItem, StageDiagnostics, StudentProfile } from '../types/horizon';

export function evaluateSharedGround(
  anchor: StudentProfile,
  candidate: StudentProfile
): StageDiagnostics {
  const evidence: EvidenceItem[] = [];
  let matches = 0;

  // Compare interest items individually for genuine conceptual overlap
  for (const aInt of anchor.interests) {
    const aTokens = new Set(tokenizeConcepts(aInt));
    const aDomains = extractSemanticDomains([aInt]);

    let bestCand: string | null = null;
    let bestScore = 0;

    for (const bInt of candidate.interests) {
      const bTokens = tokenizeConcepts(bInt);
      const bDomains = extractSemanticDomains([bInt]);

      const directOverlap = bTokens.filter((t) => aTokens.has(t)).length;
      const domainOverlap = bDomains.filter((d) => aDomains.includes(d)).length;
      const pairStrength = directOverlap * 1.4 + domainOverlap * 0.95;

      if (pairStrength > bestScore && (directOverlap >= 1 || domainOverlap >= 1)) {
        bestScore = pairStrength;
        bestCand = bInt;
      }
    }

    if (bestCand && bestScore >= 0.9) {
      matches += Math.min(bestScore, 2.2);
      evidence.push({
        id: `sg-${anchor.id}-${candidate.id}-${evidence.length}`,
        stage: 'sharedGround',
        section: 'sharedGround',
        kind: 'positive',
        claim: `Overlapping curiosity around ${aInt.toLowerCase()} and ${bestCand.toLowerCase()}.`,
        fromAnswers: {
          anchorField: 'Interests',
          anchorQuote: aInt,
          candidateField: 'Interests',
          candidateQuote: bestCand,
        },
      });
    }
  }

  // Secondary check on shared domain themes in goals
  const aGoalDomains = extractSemanticDomains(anchor.goals);
  const bGoalDomains = extractSemanticDomains(candidate.goals);
  const sharedGoalDomain = aGoalDomains.find((d) => bGoalDomains.includes(d));
  if (sharedGoalDomain && anchor.goals[0] && candidate.goals[0] && evidence.length < 3) {
    matches += 1.05;
    evidence.push({
      id: `sg-goal-${anchor.id}-${candidate.id}`,
      stage: 'sharedGround',
      section: 'sharedGround',
      kind: 'positive',
      claim: `Moving in a similar intellectual direction this year across independent goals.`,
      fromAnswers: {
        anchorField: 'Goals',
        anchorQuote: anchor.goals[0],
        candidateField: 'Goals',
        candidateQuote: candidate.goals[0],
      },
    });
  }

  // Cap shared-ground score with diminishing returns so hobby similarity alone never dominates
  const internalScore = Math.min(1, matches / 3.8);
  const status =
    internalScore >= 0.72 ? 'Strong' : internalScore >= 0.36 ? 'Solid' : 'Emerging';
  const dotLevel =
    internalScore >= 0.75 ? 4 : internalScore >= 0.48 ? 3 : internalScore >= 0.22 ? 2 : 1;

  return {
    stage: 'sharedGround',
    label: '2. Shared Ground',
    status,
    dotLevel,
    summary:
      evidence.length > 0
        ? `Found ${evidence.length} grounded overlap(s) without letting hobbies overpower values.`
        : 'Few overlapping hobbies on paper — deeper compatibility rests on values and complementarity.',
    evidenceCount: evidence.length,
    internalScore,
    evidence: evidence.slice(0, 3),
  };
}
