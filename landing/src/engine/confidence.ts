import type { StageDiagnostics, StudentProfile } from './types';

export interface UserConfidenceAssessment {
  tier: 'Emerging' | 'Solid' | 'Strong';
  insufficientEvidence: boolean;
  missingPrompts: string[];
}

export function assessAnchorConfidence(anchor: StudentProfile): UserConfidenceAssessment {
  const missingPrompts: string[] = [];

  if (anchor.interests.length === 0) missingPrompts.push('Share two things you are genuinely curious about');
  if (anchor.values.length === 0) missingPrompts.push('Name one or two values you refuse to compromise on');
  if (!anchor.copingStyle.trim()) missingPrompts.push('Tell us how you regulate stress during hard weeks');
  if (!anchor.communicationStyle.trim()) missingPrompts.push('Note your preferred rhythm for conversations');
  if (anchor.goals.length === 0) missingPrompts.push('Add one concrete goal for this semester');

  const insights = anchor.insights ?? [];
  const stances = anchor.stances ?? [];
  const richInsights = insights.filter((i) => i.quote.trim().length >= 25);
  const confirmedInsights = insights.filter((i) => i.userConfirmed);
  const reasonedStances = stances.filter((s) => s.reasoning.trim().length >= 15);
  const disputedCount = anchor.mbtiProfile?.disputed?.length ?? 0;

  const populatedSections =
    (anchor.mbti.length === 4 ? 1 : 0) +
    (anchor.interests.length > 0 ? 1 : 0) +
    (anchor.values.length > 0 ? 1 : 0) +
    (anchor.goals.length > 0 ? 1 : 0) +
    (anchor.copingStyle.trim() ? 1 : 0) +
    (anchor.communicationStyle.trim() ? 1 : 0) +
    (anchor.strengths.length > 0 ? 1 : 0);

  // Explicit thin/contradictory guard: heavy Act 1 disputes without Guide clarification OR thin overall depth
  const contradictoryUnresolved =
    disputedCount >= 3 && richInsights.length + reasonedStances.length < 2;

  const hasRichGuideData = insights.length > 0 || stances.length > 0;
  const effectiveDepth =
    richInsights.length * 1.4 +
    confirmedInsights.length * 0.6 +
    reasonedStances.length * 1.3 +
    (anchor.depth ?? 0) * 0.4;

  const legacyThin = !hasRichGuideData && (anchor.answeredCount < 6 || populatedSections < 3);
  const guideThin = hasRichGuideData && effectiveDepth < 2.2 && anchor.answeredCount < 6;

  if (legacyThin || guideThin || contradictoryUnresolved) {
    const prompts = contradictoryUnresolved
      ? [
          'You flagged several rough-sketch tendencies as "Not quite" — talk with the Guide a little more so we rely on your real words',
          ...missingPrompts,
        ]
      : missingPrompts.length > 0
        ? missingPrompts
        : ['Talk with the Guide for a couple more exchanges so every match rests on concrete examples'];

    return {
      tier: 'Emerging',
      insufficientEvidence: true,
      missingPrompts: prompts,
    };
  }

  if (
    anchor.answeredCount >= 11 &&
    populatedSections >= 5 &&
    (!hasRichGuideData || effectiveDepth >= 6.5)
  ) {
    return {
      tier: 'Strong',
      insufficientEvidence: false,
      missingPrompts,
    };
  }

  return {
    tier: 'Solid',
    insufficientEvidence: false,
    missingPrompts,
  };
}

export function evaluatePairConfidence(
  anchor: StudentProfile,
  candidate: StudentProfile,
  allStageEvidenceCount: number
): StageDiagnostics {
  const minAnswered = Math.min(anchor.answeredCount, candidate.answeredCount);
  const anchorDepth =
    (anchor.insights?.length ?? 0) + (anchor.stances?.length ?? 0) + (anchor.depth ?? 0);
  const candDepth =
    (candidate.insights?.length ?? 0) + (candidate.stances?.length ?? 0) + (candidate.depth ?? 0);

  let tier: 'Emerging' | 'Solid' | 'Strong' = 'Emerging';
  let internalScore = 0.4;
  let dotLevel: 1 | 2 | 3 | 4 = 2;

  const strongDepth =
    minAnswered >= 13 &&
    allStageEvidenceCount >= 5 &&
    (anchorDepth === 0 || candDepth === 0 || Math.min(anchorDepth, candDepth) >= 6);

  if (strongDepth) {
    tier = 'Strong';
    internalScore = 0.94;
    dotLevel = 4;
  } else if (minAnswered >= 8 && allStageEvidenceCount >= 3) {
    tier = 'Solid';
    internalScore = 0.72;
    dotLevel = 3;
  } else {
    tier = 'Emerging';
    internalScore = 0.45;
    dotLevel = 2;
  }

  return {
    stage: 'confidence',
    label: '6. Confidence & Evidence',
    status: tier,
    dotLevel,
    summary:
      tier === 'Strong'
        ? `Backed by ${allStageEvidenceCount} grounded cross-section signals from both students.`
        : tier === 'Solid'
          ? 'Solid multi-signal evidence across several completed prompts and stances.'
          : 'Early evidence — talking further with the Guide will sharpen explanations.',
    evidenceCount: allStageEvidenceCount,
    internalScore,
    evidence: [],
  };
}
