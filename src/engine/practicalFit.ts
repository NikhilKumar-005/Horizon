import { resolveConsentField } from './stanceEvaluator';
import { detectCommCadence } from './textAnalysis';
import type { EvidenceItem, LookingForMode, StageDiagnostics, StudentProfile } from '../types/horizon';

export function evaluatePracticalFit(
  anchor: StudentProfile,
  candidate: StudentProfile,
  sharedModes: LookingForMode[]
): StageDiagnostics {
  const evidence: EvidenceItem[] = [];
  let score = 0.3;

  // 1. Overlapping campus availability windows
  const sharedWindows = anchor.availabilityWindows.filter((w) =>
    candidate.availabilityWindows.includes(w)
  );
  if (sharedWindows.length > 0) {
    score += Math.min(0.36, sharedWindows.length * 0.19);
    evidence.push({
      id: `pf-win-${anchor.id}-${candidate.id}`,
      stage: 'practicalFit',
      section: 'practicalReadiness',
      kind: 'practical',
      claim: `Natural schedule overlap around ${sharedWindows.join(' and ')}.`,
      fromAnswers: {
        anchorField: 'Availability',
        anchorQuote: anchor.availabilityWindows.join(', ') || 'Flexible campus schedule',
        candidateField: 'Availability',
        candidateQuote: candidate.availabilityWindows.join(', ') || 'Flexible campus schedule',
      },
    });
  } else if (anchor.availabilityWindows.length > 0 && candidate.availabilityWindows.length > 0) {
    evidence.push({
      id: `pf-win-diff-${anchor.id}-${candidate.id}`,
      stage: 'practicalFit',
      section: 'differences',
      kind: 'difference',
      claim: 'Different preferred study/meeting hours — may require scheduling ahead across weeks.',
      fromAnswers: {
        anchorField: 'Availability',
        anchorQuote: anchor.availabilityWindows.join(', '),
        candidateField: 'Availability',
        candidateQuote: candidate.availabilityWindows.join(', '),
      },
    });
  }

  // 2. Communication cadence fit — prioritize Communication insights + privacy rules
  const aCommResolved = resolveConsentField(
    anchor,
    'Communication',
    anchor.communicationStyle,
    'Communication cadence noted privately'
  );
  const bCommResolved = resolveConsentField(
    candidate,
    'Communication',
    candidate.communicationStyle,
    'Communication cadence noted privately'
  );

  const aCad = detectCommCadence(aCommResolved.textForAnalysis);
  const bCad = detectCommCadence(bCommResolved.textForAnalysis);

  if (aCad === 'constant_urgent' || bCad === 'constant_urgent') {
    score -= 0.15;
    evidence.push({
      id: `pf-comm-diff-${anchor.id}-${candidate.id}`,
      stage: 'practicalFit',
      section: 'differences',
      kind: 'difference',
      claim: 'Pace mismatch in messaging expectations (constant pings vs. deliberate spacing).',
      fromAnswers: {
        anchorField: 'Communication',
        anchorQuote: aCommResolved.quoteForDisplay,
        anchorVisibility: aCommResolved.visibility,
        candidateField: 'Communication',
        candidateQuote: bCommResolved.quoteForDisplay,
        candidateVisibility: bCommResolved.visibility,
      },
    });
  } else if (
    aCad === bCad ||
    (aCad === 'periodic_deep' && bCad === 'structured_concise') ||
    (bCad === 'periodic_deep' && aCad === 'structured_concise')
  ) {
    score += 0.24;
    evidence.push({
      id: `pf-comm-${anchor.id}-${candidate.id}`,
      stage: 'practicalFit',
      section: 'practicalReadiness',
      kind: 'practical',
      claim: 'Low-friction communication rhythm that aligns how often and deeply you both check in.',
      fromAnswers: {
        anchorField: 'Communication',
        anchorQuote: aCommResolved.quoteForDisplay,
        anchorVisibility: aCommResolved.visibility,
        candidateField: 'Communication',
        candidateQuote: bCommResolved.quoteForDisplay,
        candidateVisibility: bCommResolved.visibility,
      },
    });
  }

  // 3. Purpose-specific readiness boost
  const sameYearStudy =
    sharedModes.includes('study') &&
    anchor.year === candidate.year &&
    /exam|placement|interview|course|study|problem/i.test(
      [...anchor.goals, ...candidate.goals].join(' ')
    );
  const mutualProject =
    sharedModes.includes('project') &&
    anchor.goals.some((g) => /build|prototype|co-op|venture|launch|tool/i.test(g)) &&
    candidate.goals.some((g) => /build|prototype|co-op|venture|launch|tool/i.test(g));

  if (sameYearStudy || mutualProject) {
    score += 0.18;
    evidence.push({
      id: `pf-purpose-${anchor.id}-${candidate.id}`,
      stage: 'practicalFit',
      section: 'practicalReadiness',
      kind: 'practical',
      claim: mutualProject
        ? 'Shared project readiness — both explicitly looking to build and ship concrete work together.'
        : 'Study accountability timing matches around the same academic stage and goals.',
      fromAnswers: {
        anchorField: 'Current goal',
        anchorQuote: anchor.goals[0] || 'Focused study/project goal',
        candidateField: 'Current goal',
        candidateQuote: candidate.goals[0] || 'Focused study/project goal',
      },
    });
  }

  const internalScore = Math.max(0.08, Math.min(1, score));
  const status =
    internalScore >= 0.72 ? 'Strong' : internalScore >= 0.48 ? 'Solid' : 'Emerging';
  const dotLevel =
    internalScore >= 0.75 ? 4 : internalScore >= 0.52 ? 3 : 2;

  return {
    stage: 'practicalFit',
    label: '5. Practical Fit',
    status,
    dotLevel,
    summary:
      sharedWindows.length > 0
        ? `Practical timing aligns around ${sharedWindows.join(', ')} with compatible cadence.`
        : 'Shared connection intent established; coordinate calendar windows upfront.',
    evidenceCount: evidence.length,
    internalScore,
    evidence: evidence.slice(0, 3),
  };
}
