import { tokenizeConcepts } from './textAnalysis';
import type {
  EvidenceItem,
  InsightTheme,
  InsightVisibility,
  StudentInsight,
  StudentProfile,
  StudentStance,
} from './types';

export interface ConsentFormattedText {
  textForAnalysis: string;
  quoteForDisplay: string;
  visibility?: InsightVisibility;
}

export function resolveConsentField(
  profile: StudentProfile,
  theme: InsightTheme,
  fallbackRawText: string,
  genericPrivateSummary: string
): ConsentFormattedText {
  const matched = profile.insights?.find((i) => i.theme === theme);
  if (!matched) {
    return {
      textForAnalysis: fallbackRawText,
      quoteForDisplay: fallbackRawText,
    };
  }

  const analysis = `${matched.interpretation}. ${matched.quote}`.trim();
  if (matched.visibility === 'matching_only') {
    return {
      textForAnalysis: analysis,
      quoteForDisplay: matched.interpretation || genericPrivateSummary,
      visibility: 'matching_only',
    };
  }

  return {
    textForAnalysis: analysis,
    quoteForDisplay: matched.quote,
    visibility: 'quotable',
  };
}

export function formatStanceQuote(
  stance: StudentStance
): { quote: string; visibility: InsightVisibility } {
  if (stance.visibility === 'matching_only') {
    return {
      quote: `Private reflection backing a "${stance.position}" view on "${stance.statement}"`,
      visibility: 'matching_only',
    };
  }
  return {
    quote: `${stance.position.toUpperCase()}: “${stance.reasoning}”`,
    visibility: 'quotable',
  };
}

const REASONING_THEMES: RegExp[] = [
  /honest|candor|truth|direct/i,
  /trust|safety|loyal|dependab|reliability/i,
  /peace|calm|kind|gentle|care|empath/i,
  /resent|silent|fester|avoid/i,
  /plan|schedule|commit|flexib|spontan|adapt/i,
  /goal|ambition|boundar|balance|priorit/i,
  /respect|listen|curious|understand|learn|perspective/i,
  /humor|debate|challenge|sharp|rigor|idea/i,
];

const CURIOUS_RESPECTFUL_RX =
  /curious|respect|listen|understand|learn|context|depends|balance|perspect|grow|care|thoughtful|honest|nuance|differently/i;

const HOSTILE_RX =
  /stupid|weak|idiots|win at all costs|crush|always wrong|never listen|pathetic/i;

export function computeReasoningSimilarity(aText: string, bText: string): number {
  const aTokens = new Set(tokenizeConcepts(aText));
  const bTokens = tokenizeConcepts(bText);

  let tokenJaccard = 0;
  if (aTokens.size > 0 && bTokens.length > 0) {
    const inter = bTokens.filter((t) => aTokens.has(t)).length;
    const union = new Set([...aTokens, ...bTokens]).size;
    tokenJaccard = union > 0 ? inter / union : 0;
  }

  let themeMatches = 0;
  let themeTotal = 0;
  for (const rx of REASONING_THEMES) {
    const hitA = rx.test(aText);
    const hitB = rx.test(bText);
    if (hitA || hitB) {
      themeTotal += 1;
      if (hitA && hitB) themeMatches += 1;
    }
  }
  const themeOverlap = themeTotal > 0 ? themeMatches / themeTotal : 0;

  return Math.min(1, tokenJaccard * 0.55 + themeOverlap * 0.65);
}

export function isCuriousRespectfulReasoning(text: string): boolean {
  if (!text.trim() || HOSTILE_RX.test(text)) return false;
  return CURIOUS_RESPECTFUL_RX.test(text);
}

export interface StanceComparisonOutput {
  alignedEvidence: EvidenceItem[];
  complementaryEvidence: EvidenceItem[];
  alignedScoreDelta: number;
  complementaryScoreDelta: number;
}

export function evaluateStancePairs(
  anchor: StudentProfile,
  candidate: StudentProfile
): StanceComparisonOutput {
  const alignedEvidence: EvidenceItem[] = [];
  const complementaryEvidence: EvidenceItem[] = [];
  let alignedScoreDelta = 0;
  let complementaryScoreDelta = 0;

  const aStances = anchor.stances ?? [];
  const bStances = candidate.stances ?? [];
  if (aStances.length === 0 || bStances.length === 0) {
    return {
      alignedEvidence,
      complementaryEvidence,
      alignedScoreDelta,
      complementaryScoreDelta,
    };
  }

  for (const aSt of aStances) {
    const bSt = bStances.find((s) => s.statementId === aSt.statementId);
    if (!bSt) continue;

    const aRef = formatStanceQuote(aSt);
    const bRef = formatStanceQuote(bSt);
    const sim = computeReasoningSimilarity(aSt.reasoning, bSt.reasoning);

    if (aSt.position === bSt.position) {
      if (sim >= 0.25) {
        // Genuine philosophical convergence: same position backed by matching underlying reasoning
        alignedScoreDelta += 0.16;
        alignedEvidence.push({
          id: `st-deep-${anchor.id}-${candidate.id}-${aSt.statementId}`,
          stage: 'philosophicalAlignment',
          section: 'alignedPerspectives',
          kind: 'positive',
          claim: `Shared reasoning behind “${aSt.statement}” — both arrive there from a similar lived principle.`,
          fromAnswers: {
            anchorField: `Stance (${aSt.position})`,
            anchorQuote: aRef.quote,
            anchorVisibility: aRef.visibility,
            candidateField: `Stance (${bSt.position})`,
            candidateQuote: bRef.quote,
            candidateVisibility: bRef.visibility,
          },
        });
      } else {
        // Same position with different reasoning = shallow alignment (deliberately low delta!)
        alignedScoreDelta += 0.025;
      }
      continue;
    }

    // Check opposing (or distinct) positions backed by curious, respectful reasoning
    const distinctOpposite =
      (aSt.position === 'agree' && bSt.position === 'disagree') ||
      (aSt.position === 'disagree' && bSt.position === 'agree') ||
      (aSt.position === 'mixed' && bSt.position !== 'mixed') ||
      (bSt.position === 'mixed' && aSt.position !== 'mixed');

    if (
      distinctOpposite &&
      isCuriousRespectfulReasoning(aSt.reasoning) &&
      isCuriousRespectfulReasoning(bSt.reasoning)
    ) {
      complementaryScoreDelta += 0.14;
      complementaryEvidence.push({
        id: `st-comp-${anchor.id}-${candidate.id}-${aSt.statementId}`,
        stage: 'complementaryDynamics',
        section: 'complementaryDynamics',
        kind: 'positive',
        claim: `Productive perspective contrast on “${aSt.statement}” — differing instincts backed by curious, respectful reasoning.`,
        fromAnswers: {
          anchorField: `Stance (${aSt.position})`,
          anchorQuote: aRef.quote,
          anchorVisibility: aRef.visibility,
          candidateField: `Stance (${bSt.position})`,
          candidateQuote: bRef.quote,
          candidateVisibility: bRef.visibility,
        },
      });
    }
  }

  return {
    alignedEvidence,
    complementaryEvidence,
    alignedScoreDelta: Math.min(0.42, alignedScoreDelta),
    complementaryScoreDelta: Math.min(0.32, complementaryScoreDelta),
  };
}

export function extractInsightThemeQuote(
  profile: StudentProfile,
  theme: InsightTheme,
  fallbackRaw: string
): { quote: string; visibility?: InsightVisibility } {
  const ins: StudentInsight | undefined = profile.insights?.find((i) => i.theme === theme);
  if (!ins) return { quote: fallbackRaw };
  if (ins.visibility === 'matching_only') {
    return { quote: ins.interpretation, visibility: 'matching_only' };
  }
  return { quote: ins.quote, visibility: 'quotable' };
}
