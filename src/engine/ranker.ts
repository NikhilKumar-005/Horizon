import { evaluateConstraints } from './constraints';
import { evaluateSharedGround } from './sharedGround';
import { evaluatePhilosophicalAlignment } from './philosophicalAlignment';
import { evaluateComplementaryDynamics } from './complementaryDynamics';
import { evaluatePracticalFit } from './practicalFit';
import { assessAnchorConfidence, evaluatePairConfidence } from './confidence';
import { buildMatchExplanationCard } from './explanation';
import type {
  DiscoveryEvaluationResult,
  LookingForMode,
  MatchArchetype,
  RankedMatchResult,
  StageDiagnostics,
  StudentProfile,
} from '../types/horizon';

function computeComposite(
  stages: StageDiagnostics[],
  requestedMode?: LookingForMode | 'all'
): number {
  const get = (id: string) => stages.find((s) => s.stage === id)?.internalScore ?? 0;

  const sg = get('sharedGround');
  const pa = get('philosophicalAlignment');
  const cd = get('complementaryDynamics');
  const pf = get('practicalFit');

  // Mode-sensitive weighting (purely internal; never displayed in UI)
  if (requestedMode === 'project') {
    return sg * 0.14 + pa * 0.28 + cd * 0.36 + pf * 0.22;
  }
  if (requestedMode === 'study') {
    return sg * 0.22 + pa * 0.26 + cd * 0.2 + pf * 0.32;
  }
  if (requestedMode === 'conversation') {
    return sg * 0.26 + pa * 0.36 + cd * 0.24 + pf * 0.14;
  }
  // Balanced multi-lens ranking across all modes
  return sg * 0.22 + pa * 0.28 + cd * 0.3 + pf * 0.2;
}

function selectDiverseTopThree(candidates: RankedMatchResult[]): RankedMatchResult[] {
  if (candidates.length <= 3) return candidates;

  // Ensure the top 3 naturally surfaces distinct compatibility dimensions when contenders exist
  const chosen: RankedMatchResult[] = [];
  const usedIds = new Set<string>();

  const bestForArchetype = (arch: MatchArchetype): RankedMatchResult | undefined => {
    const matching = candidates
      .filter((c) => !usedIds.has(c.candidate.id))
      .sort((a, b) => {
        const aSig =
          arch === 'shared_ground'
            ? (a.stages[1].internalScore * 0.65 + a.stages[2].internalScore * 0.35) * 0.5 +
              a.internalRankComposite * 0.5
            : arch === 'complementary'
              ? a.stages[3].internalScore * 0.55 + a.internalRankComposite * 0.45
              : a.stages[4].internalScore * 0.55 + a.internalRankComposite * 0.45;
        const bSig =
          arch === 'shared_ground'
            ? (b.stages[1].internalScore * 0.65 + b.stages[2].internalScore * 0.35) * 0.5 +
              b.internalRankComposite * 0.5
            : arch === 'complementary'
              ? b.stages[3].internalScore * 0.55 + b.internalRankComposite * 0.45
              : b.stages[4].internalScore * 0.55 + b.internalRankComposite * 0.45;
        return bSig - aSig;
      });
    return matching[0];
  };

  // Pick strongest overall #1 first cleanly
  const topOverall = candidates[0];
  chosen.push(topOverall);
  usedIds.add(topOverall.candidate.id);

  // Fill remaining two slots prioritizing underrepresented compatibility archetypes within quality band
  const archetypes: MatchArchetype[] = ['shared_ground', 'complementary', 'practical'];
  const missingArchs = archetypes.filter((ar) => ar !== topOverall.card.leadArchetype);

  for (const arch of missingArchs) {
    if (chosen.length >= 3) break;
    const pick = bestForArchetype(arch);
    if (pick && pick.internalRankComposite >= topOverall.internalRankComposite * 0.72) {
      chosen.push({
        ...pick,
        card: buildMatchExplanationCard(
          pick.candidate, // unused in headline when archetype forced
          pick.candidate,
          pick.stages,
          arch
        ),
      });
      usedIds.add(pick.candidate.id);
    }
  }

  for (const fallback of candidates) {
    if (chosen.length >= 3) break;
    if (!usedIds.has(fallback.candidate.id)) {
      chosen.push(fallback);
      usedIds.add(fallback.candidate.id);
    }
  }

  return chosen;
}

export function evaluateDiscoveryMatches(
  anchor: StudentProfile,
  pool: StudentProfile[],
  requestedMode: LookingForMode | 'all' = 'all'
): DiscoveryEvaluationResult {
  const userConfidence = assessAnchorConfidence(anchor);

  if (userConfidence.insufficientEvidence) {
    return {
      insufficientEvidence: true,
      userConfidenceTier: userConfidence.tier,
      missingPrompts: userConfidence.missingPrompts,
      gentleNotice:
        'We need to know you a little better before recommending thoughtful matches. Answer a few more reflections so every connection rests on real evidence.',
      matches: [],
      evaluatedCount: 0,
    };
  }

  const scored: RankedMatchResult[] = [];

  for (const candidate of pool) {
    const cRes = evaluateConstraints(anchor, candidate, requestedMode);
    if (!cRes.passed) continue;

    const sg = evaluateSharedGround(anchor, candidate);
    const pa = evaluatePhilosophicalAlignment(anchor, candidate);
    const cd = evaluateComplementaryDynamics(anchor, candidate);
    const pf = evaluatePracticalFit(anchor, candidate, cRes.sharedModes);

    const evidenceCount =
      sg.evidence.length + pa.evidence.length + cd.evidence.length + pf.evidence.length;
    const conf = evaluatePairConfidence(anchor, candidate, evidenceCount);

    const stages: StageDiagnostics[] = [cRes.stage, sg, pa, cd, pf, conf];
    const composite = computeComposite(stages, requestedMode);

    // Build honest card grounded strictly in Anchor + Candidate stages
    const card = buildMatchExplanationCard(anchor, candidate, stages);

    scored.push({
      candidate,
      card,
      stages,
      internalRankComposite: composite,
    });
  }

  scored.sort((a, b) => {
    if (Math.abs(b.internalRankComposite - a.internalRankComposite) > 1e-6) {
      return b.internalRankComposite - a.internalRankComposite;
    }
    return a.candidate.id.localeCompare(b.candidate.id);
  });

  // Preserve anchor inside recomputed diverse card builder cleanly
  const top3Raw = selectDiverseTopThree(scored);
  const top3 = top3Raw.map((item) => ({
    ...item,
    card: buildMatchExplanationCard(anchor, item.candidate, item.stages, item.card.leadArchetype),
  }));

  return {
    insufficientEvidence: false,
    userConfidenceTier: userConfidence.tier,
    missingPrompts: userConfidence.missingPrompts,
    matches: top3,
    evaluatedCount: scored.length,
  };
}

/**
 * Evaluates full ranked pool (used by What-If Lab to compute rank shifts cleanly across all candidates).
 */
export function rankAllCandidates(
  anchor: StudentProfile,
  pool: StudentProfile[],
  requestedMode: LookingForMode | 'all' = 'all'
): RankedMatchResult[] {
  const userConfidence = assessAnchorConfidence(anchor);
  if (userConfidence.insufficientEvidence) return [];

  const scored: RankedMatchResult[] = [];
  for (const candidate of pool) {
    const cRes = evaluateConstraints(anchor, candidate, requestedMode);
    if (!cRes.passed) continue;

    const sg = evaluateSharedGround(anchor, candidate);
    const pa = evaluatePhilosophicalAlignment(anchor, candidate);
    const cd = evaluateComplementaryDynamics(anchor, candidate);
    const pf = evaluatePracticalFit(anchor, candidate, cRes.sharedModes);
    const evidenceCount =
      sg.evidence.length + pa.evidence.length + cd.evidence.length + pf.evidence.length;
    const conf = evaluatePairConfidence(anchor, candidate, evidenceCount);

    const stages: StageDiagnostics[] = [cRes.stage, sg, pa, cd, pf, conf];
    const composite = computeComposite(stages, requestedMode);
    const card = buildMatchExplanationCard(anchor, candidate, stages);

    scored.push({ candidate, card, stages, internalRankComposite: composite });
  }

  return scored.sort((a, b) => b.internalRankComposite - a.internalRankComposite);
}
