import { evaluateStancePairs, resolveConsentField } from './stanceEvaluator';
import {
  detectCopingProfile,
  detectStrengthGrowthBridge,
  extractSemanticDomains,
} from './textAnalysis';
import type { EvidenceItem, MbtiDimension, StageDiagnostics, StudentProfile } from '../types/horizon';

function isDimDisputed(profile: StudentProfile, dim: MbtiDimension): boolean {
  return Boolean(
    profile.mbtiProfile?.disputed?.includes(dim) ||
      profile.mbtiProfile?.dims?.[dim]?.userDisputed
  );
}

function effectivePole(profile: StudentProfile, dim: MbtiDimension, charIdx: number): string {
  const fromObj = profile.mbtiProfile?.dims?.[dim]?.pole;
  if (fromObj) return fromObj;
  return profile.mbti.length === 4 ? profile.mbti[charIdx] : 'X';
}

export function evaluateComplementaryDynamics(
  anchor: StudentProfile,
  candidate: StudentProfile
): StageDiagnostics {
  const evidence: EvidenceItem[] = [];
  let score = 0.28;

  // 1. Mutual Strength <-> Growth Area balance
  const aHelpsB = detectStrengthGrowthBridge(anchor, candidate);
  const bHelpsA = detectStrengthGrowthBridge(candidate, anchor);

  if (bHelpsA) {
    score += 0.23;
    evidence.push({
      id: `comp-ba-${anchor.id}-${candidate.id}`,
      stage: 'complementaryDynamics',
      section: 'complementaryDynamics',
      kind: 'positive',
      claim: `${candidate.displayName} brings ${bHelpsA.overlapTerms[0]}, which directly supports where you want to stretch.`,
      fromAnswers: {
        anchorField: 'Growth area',
        anchorQuote: bHelpsA.growthQuote,
        candidateField: 'Strengths',
        candidateQuote: bHelpsA.strengthQuote,
      },
    });
  }

  if (aHelpsB) {
    score += 0.2;
    evidence.push({
      id: `comp-ab-${anchor.id}-${candidate.id}`,
      stage: 'complementaryDynamics',
      section: 'complementaryDynamics',
      kind: 'positive',
      claim: `Your natural edge in ${aHelpsB.overlapTerms[0]} rounds out ${candidate.displayName}’s focus nicely.`,
      fromAnswers: {
        anchorField: 'Strengths',
        anchorQuote: aHelpsB.strengthQuote,
        candidateField: 'Growth area',
        candidateQuote: aHelpsB.growthQuote,
      },
    });
  }

  // 2. Coping & Stress Support Rhythm — driven FIRST by insights + free text, respecting visibility
  const aCopeResolved = resolveConsentField(
    anchor,
    'Under stress',
    anchor.copingStyle,
    'Shared privately how they navigate stress'
  );
  const bCopeResolved = resolveConsentField(
    candidate,
    'Under stress',
    candidate.copingStyle,
    'Shared privately how they navigate stress'
  );

  const aCope = detectCopingProfile(aCopeResolved.textForAnalysis);
  const bCope = detectCopingProfile(bCopeResolved.textForAnalysis);

  if (aCope.has('pushy_urgent') || bCope.has('pushy_urgent')) {
    score -= 0.22;
    evidence.push({
      id: `comp-push-${anchor.id}-${candidate.id}`,
      stage: 'complementaryDynamics',
      section: 'differences',
      kind: 'difference',
      claim:
        'Different stress urgency — one pushes immediate confrontation while the other prefers calm reflection.',
      fromAnswers: {
        anchorField: 'Under stress',
        anchorQuote: aCopeResolved.quoteForDisplay,
        anchorVisibility: aCopeResolved.visibility,
        candidateField: 'Under stress',
        candidateQuote: bCopeResolved.quoteForDisplay,
        candidateVisibility: bCopeResolved.visibility,
      },
    });
  } else if (aCope.has('talks_out') && bCope.has('talks_out')) {
    score += 0.26;
    evidence.push({
      id: `comp-talks-${anchor.id}-${candidate.id}`,
      stage: 'complementaryDynamics',
      section: 'complementaryDynamics',
      kind: 'positive',
      claim:
        'You both steady yourselves by talking stress through out loud rather than bottling tension.',
      fromAnswers: {
        anchorField: 'Under stress',
        anchorQuote: aCopeResolved.quoteForDisplay,
        anchorVisibility: aCopeResolved.visibility,
        candidateField: 'Under stress',
        candidateQuote: bCopeResolved.quoteForDisplay,
        candidateVisibility: bCopeResolved.visibility,
      },
    });
  } else if (
    (aCope.has('needs_space') && bCope.has('patient_listener')) ||
    (bCope.has('needs_space') && aCope.has('patient_listener'))
  ) {
    score += 0.22;
    evidence.push({
      id: `comp-listen-${anchor.id}-${candidate.id}`,
      stage: 'complementaryDynamics',
      section: 'complementaryDynamics',
      kind: 'positive',
      claim:
        'Balanced stress support — patience and listening room align cleanly with needing initial quiet space.',
      fromAnswers: {
        anchorField: 'Under stress',
        anchorQuote: aCopeResolved.quoteForDisplay,
        anchorVisibility: aCopeResolved.visibility,
        candidateField: 'Under stress',
        candidateQuote: bCopeResolved.quoteForDisplay,
        candidateVisibility: bCopeResolved.visibility,
      },
    });
  } else if (aCope.has('needs_space') && bCope.has('needs_space')) {
    score += 0.14;
    evidence.push({
      id: `comp-space-${anchor.id}-${candidate.id}`,
      stage: 'complementaryDynamics',
      section: 'complementaryDynamics',
      kind: 'positive',
      claim:
        'Mutual respect for solo decompression time before returning to candid conversation.',
      fromAnswers: {
        anchorField: 'Under stress',
        anchorQuote: aCopeResolved.quoteForDisplay,
        anchorVisibility: aCopeResolved.visibility,
        candidateField: 'Under stress',
        candidateQuote: bCopeResolved.quoteForDisplay,
        candidateVisibility: bCopeResolved.visibility,
      },
    });
  } else if (
    (aCope.has('needs_space') && bCope.has('talks_out')) ||
    (bCope.has('needs_space') && aCope.has('talks_out'))
  ) {
    evidence.push({
      id: `comp-diff-pace-${anchor.id}-${candidate.id}`,
      stage: 'complementaryDynamics',
      section: 'differences',
      kind: 'difference',
      claim:
        'Different coping cadence — one recharges alone first while the other talks stress out immediately.',
      fromAnswers: {
        anchorField: 'Under stress',
        anchorQuote: aCopeResolved.quoteForDisplay,
        anchorVisibility: aCopeResolved.visibility,
        candidateField: 'Under stress',
        candidateQuote: bCopeResolved.quoteForDisplay,
        candidateVisibility: bCopeResolved.visibility,
      },
    });
  }

  // 3. Opposing Stances with Respectful, Curious Reasoning -> Complementary Evidence Item
  const stanceEval = evaluateStancePairs(anchor, candidate);
  if (stanceEval.complementaryEvidence.length > 0) {
    score += stanceEval.complementaryScoreDelta;
    for (const ev of stanceEval.complementaryEvidence.slice(0, 2)) {
      evidence.push(ev);
    }
  }

  // 4. Cross-discipline goal collaboration
  const crossDisciplinary =
    anchor.program !== candidate.program &&
    anchor.lookingFor.includes('project') &&
    candidate.lookingFor.includes('project') &&
    extractSemanticDomains(anchor.goals).some((d) =>
      extractSemanticDomains([...candidate.goals, ...candidate.interests]).includes(d)
    );

  if (crossDisciplinary) {
    score += 0.14;
  }

  // 5. MBTI tiebreaker/supporting signal ONLY — neutral on 'X', and down-weighted when disputed!
  const aTF = effectivePole(anchor, 'TF', 2);
  const bTF = effectivePole(candidate, 'TF', 2);
  const aEI = effectivePole(anchor, 'EI', 0);
  const bEI = effectivePole(candidate, 'EI', 0);

  const tfDisputed = isDimDisputed(anchor, 'TF') || isDimDisputed(candidate, 'TF');
  const eiDisputed = isDimDisputed(anchor, 'EI') || isDimDisputed(candidate, 'EI');

  const tfBalanced = aTF !== 'X' && bTF !== 'X' && aTF !== bTF;
  const eiBalanced = aEI !== 'X' && bEI !== 'X' && aEI !== bEI;

  if (tfBalanced && evidence.some((e) => e.kind === 'positive')) {
    score += tfDisputed ? 0.01 : 0.06;
  } else if (eiBalanced && (aHelpsB || bHelpsA)) {
    score += eiDisputed ? 0.01 : 0.05;
  }

  const internalScore = Math.max(0.05, Math.min(1, score));
  const status =
    internalScore >= 0.72 ? 'Strong' : internalScore >= 0.48 ? 'Solid' : 'Emerging';
  const dotLevel =
    internalScore >= 0.75 ? 4 : internalScore >= 0.54 ? 3 : internalScore >= 0.3 ? 2 : 1;

  return {
    stage: 'complementaryDynamics',
    label: '4. Complementary Dynamics',
    status,
    dotLevel,
    summary: evidence.some((e) => e.kind === 'positive')
      ? 'Distinct strengths, coping balance, or respectful perspective contrasts.'
      : 'Moderate stylistic contrast with fewer direct strength-to-growth bridges.',
    evidenceCount: evidence.length,
    internalScore,
    evidence: evidence.slice(0, 5),
  };
}
