import type {
  ApiMatchResponse,
  ApiPublicMatchResult,
  ApiPublicStageDiagnostics,
} from '@/lib/horizonApiClient';
import type {
  DiscoveryEvaluationResult,
  RankedMatchResult,
  StageDiagnostics,
  StudentProfile,
} from '@/types/horizon';

function mapStage(stage: ApiPublicStageDiagnostics): StageDiagnostics {
  return {
    stage: stage.stage,
    label: stage.label,
    status: stage.status,
    dotLevel: stage.dotLevel,
    summary: stage.summary,
    evidenceCount: stage.evidenceCount,
    internalScore: 0, // zero numeric scores in student-facing API payloads
    evidence: stage.evidence.map((ev) => ({
      id: ev.id,
      stage: ev.stage,
      section: ev.section,
      kind: ev.kind,
      claim: ev.claim,
      fromAnswers: {
        anchorField: ev.fromAnswers.anchorField,
        anchorQuote: ev.fromAnswers.anchorQuote,
        anchorVisibility: ev.fromAnswers.anchorVisibility ?? undefined,
        candidateField: ev.fromAnswers.candidateField,
        candidateQuote: ev.fromAnswers.candidateQuote,
        candidateVisibility: ev.fromAnswers.candidateVisibility ?? undefined,
      },
    })),
  };
}

export function mapPublicMatchToUi(item: ApiPublicMatchResult): RankedMatchResult {
  const stages = item.stages.map(mapStage);
  return {
    candidate: item.candidate as unknown as StudentProfile,
    stages,
    internalRankComposite: 0,
    card: {
      headline: item.card.headline,
      whyMightConnect: item.card.whyMightConnect,
      leadArchetype: item.card.leadArchetype,
      evidenceTierLabel: item.card.evidenceTierLabel,
      sharedGround: item.card.sharedGround.map((ev) => ({
        ...ev,
        fromAnswers: {
          ...ev.fromAnswers,
          anchorVisibility: ev.fromAnswers.anchorVisibility ?? undefined,
          candidateVisibility: ev.fromAnswers.candidateVisibility ?? undefined,
        },
      })),
      alignedPerspectives: item.card.alignedPerspectives.map((ev) => ({
        ...ev,
        fromAnswers: {
          ...ev.fromAnswers,
          anchorVisibility: ev.fromAnswers.anchorVisibility ?? undefined,
          candidateVisibility: ev.fromAnswers.candidateVisibility ?? undefined,
        },
      })),
      complementaryDynamics: item.card.complementaryDynamics.map((ev) => ({
        ...ev,
        fromAnswers: {
          ...ev.fromAnswers,
          anchorVisibility: ev.fromAnswers.anchorVisibility ?? undefined,
          candidateVisibility: ev.fromAnswers.candidateVisibility ?? undefined,
        },
      })),
      differencesToNotice: item.card.differencesToNotice.map((ev) => ({
        ...ev,
        fromAnswers: {
          ...ev.fromAnswers,
          anchorVisibility: ev.fromAnswers.anchorVisibility ?? undefined,
          candidateVisibility: ev.fromAnswers.candidateVisibility ?? undefined,
        },
      })),
      practicalReadiness: item.card.practicalReadiness.map((ev) => ({
        ...ev,
        fromAnswers: {
          ...ev.fromAnswers,
          anchorVisibility: ev.fromAnswers.anchorVisibility ?? undefined,
          candidateVisibility: ev.fromAnswers.candidateVisibility ?? undefined,
        },
      })),
      conversationStarters: item.card.conversationStarters.map((st) => ({
        ...st,
        fromAnswers: {
          ...st.fromAnswers,
          anchorVisibility: st.fromAnswers.anchorVisibility ?? undefined,
          candidateVisibility: st.fromAnswers.candidateVisibility ?? undefined,
        },
      })),
    },
  };
}

export function mapMatchResponseToDiscovery(res: ApiMatchResponse): DiscoveryEvaluationResult {
  return {
    insufficientEvidence: res.insufficientEvidence,
    userConfidenceTier: res.userConfidenceTier,
    missingPrompts: res.missingPrompts,
    gentleNotice: res.gentleNotice ?? undefined,
    matches: res.matches.map(mapPublicMatchToUi),
    evaluatedCount: res.evaluatedCount,
  };
}
