import type {
  ConversationStarterItem,
  EvidenceItem,
  MatchArchetype,
  MatchExplanationCard,
  StageDiagnostics,
  StudentProfile,
} from '../types/horizon';

function pickLeadArchetype(stages: StageDiagnostics[]): MatchArchetype {
  const sg = stages.find((s) => s.stage === 'sharedGround')?.internalScore ?? 0;
  const pa = stages.find((s) => s.stage === 'philosophicalAlignment')?.internalScore ?? 0;
  const cd = stages.find((s) => s.stage === 'complementaryDynamics')?.internalScore ?? 0;
  const pf = stages.find((s) => s.stage === 'practicalFit')?.internalScore ?? 0;

  // Determine which distinct dimension defines why this specific pairing stands out
  const sharedDriver = sg * 0.65 + pa * 0.35;
  const compDriver = cd;
  const pracDriver = pf;

  if (compDriver >= sharedDriver && compDriver >= pracDriver) return 'complementary';
  if (pracDriver > sharedDriver && pracDriver > compDriver) return 'practical';
  return 'shared_ground';
}

function buildConversationStarters(
  anchor: StudentProfile,
  candidate: StudentProfile,
  shared: EvidenceItem[],
  aligned: EvidenceItem[],
  comp: EvidenceItem[]
): ConversationStarterItem[] {
  const starters: ConversationStarterItem[] = [];

  if (shared[0]) {
    const topic = candidate.interests[0] || shared[0].fromAnswers.candidateQuote;
    starters.push({
      id: `cs-sg-${anchor.id}-${candidate.id}`,
      prompt: `What pulled you into ${topic.toLowerCase()} in the first place — was there a single moment or book?`,
      fromAnswers: shared[0].fromAnswers,
    });
  }

  if (aligned[0]) {
    starters.push({
      id: `cs-pa-${anchor.id}-${candidate.id}`,
      prompt: `You both care about "${aligned[0].fromAnswers.candidateQuote}" — what's an experience that tested that principle?`,
      fromAnswers: aligned[0].fromAnswers,
    });
  }

  if (comp[0]) {
    starters.push({
      id: `cs-cd-${anchor.id}-${candidate.id}`,
      prompt: `How do you usually balance planning ahead versus leaving room for unplanned experiments this semester?`,
      fromAnswers: comp[0].fromAnswers,
    });
  }

  if (starters.length === 0) {
    starters.push({
      id: `cs-life-${anchor.id}-${candidate.id}`,
      prompt: `What's something in ${candidate.program} right now that feels unexpectedly meaningful to you?`,
      fromAnswers: {
        anchorField: 'Program',
        anchorQuote: anchor.program,
        candidateField: 'Life context',
        candidateQuote: candidate.lifeStory,
      },
    });
  }

  return starters.slice(0, 3);
}

export function buildMatchExplanationCard(
  anchor: StudentProfile,
  candidate: StudentProfile,
  stages: StageDiagnostics[],
  forcedArchetype?: MatchArchetype
): MatchExplanationCard {
  const allEvidence = stages.flatMap((s) => s.evidence);

  const sharedGround = allEvidence.filter((e) => e.section === 'sharedGround');
  const alignedPerspectives = allEvidence.filter((e) => e.section === 'alignedPerspectives');
  const complementaryDynamics = allEvidence.filter((e) => e.section === 'complementaryDynamics');
  const practicalReadiness = allEvidence.filter((e) => e.section === 'practicalReadiness');
  const differencesToNotice = allEvidence.filter((e) => e.section === 'differences');

  const leadArchetype = forcedArchetype ?? pickLeadArchetype(stages);
  const confStage = stages.find((s) => s.stage === 'confidence');
  const evidenceTierLabel: 'Emerging' | 'Solid' | 'Strong' =
    confStage?.status === 'Strong'
      ? 'Strong'
      : confStage?.status === 'Solid'
        ? 'Solid'
        : 'Emerging';

  const headlineMap: Record<MatchArchetype, string> = {
    shared_ground: 'Familiar footing, unhurried depth',
    complementary: 'Different edges that balance cleanly',
    practical: 'Ready cadence for real work together',
  };

  const primaryClaim =
    (leadArchetype === 'complementary' && complementaryDynamics[0]?.claim) ||
    (leadArchetype === 'practical' && practicalReadiness[1]?.claim) ||
    sharedGround[0]?.claim ||
    alignedPerspectives[0]?.claim ||
    practicalReadiness[0]?.claim ||
    'Meaningful convergence across your reflections without relying on surface hype.';

  const starters = buildConversationStarters(
    anchor,
    candidate,
    sharedGround,
    alignedPerspectives,
    complementaryDynamics
  );

  return {
    headline: headlineMap[leadArchetype],
    whyMightConnect: primaryClaim,
    leadArchetype,
    evidenceTierLabel,
    sharedGround,
    alignedPerspectives,
    complementaryDynamics,
    differencesToNotice,
    practicalReadiness,
    conversationStarters: starters,
  };
}

/**
 * Optional serverless LLM enhancement fed STRICTLY evidence items with a 3s timeout.
 * Silently falls back to deterministic template copy if offline or unavailable.
 */
export async function enhanceExplanationSafely(
  card: MatchExplanationCard,
  candidateName: string
): Promise<MatchExplanationCard> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        mode: 'explain',
        candidateName,
        evidenceClaims: [
          ...card.sharedGround,
          ...card.alignedPerspectives,
          ...card.complementaryDynamics,
          ...card.practicalReadiness,
        ].map((e) => ({ section: e.section, claim: e.claim })),
      }),
    });
    if (!res.ok) return card;
    const data = (await res.json()) as { whyMightConnect?: string };
    if (data.whyMightConnect && !/\d+%/.test(data.whyMightConnect)) {
      return { ...card, whyMightConnect: data.whyMightConnect };
    }
    return card;
  } catch {
    return card;
  } finally {
    globalThis.clearTimeout(timer);
  }
}
