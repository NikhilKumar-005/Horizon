import { describe, expect, it } from 'vitest';
import { DEMO_STUDENTS, findStudentById } from '../../data/demoStudents';
import { evaluateDiscoveryMatches, rankAllCandidates } from '../ranker';
import {
  buildWhatIfOverridesFromDraft,
  deriveInitialWhatIfDraft,
  describeWhatIfShift,
} from '../whatIfPresets';

describe('What-If Simulation Presets & Live Rank Shift', () => {
  it('derives baseline draft matching Aarav and produces honest rank reordering when Aarav shifts to expressive collaborative style', () => {
    const aarav = findStudentById('aarav')!;
    const pool = DEMO_STUDENTS.filter((s) => s.id !== aarav.id);

    const baselineDraft = deriveInitialWhatIfDraft(aarav);
    expect(baselineDraft.copingId).toBe('cope-space');

    const baselineAll = rankAllCandidates(aarav, pool, 'all');
    const baselineResult = evaluateDiscoveryMatches(aarav, pool, 'all');
    const beforeIds = baselineResult.matches.map((m) => m.candidate.id);
    expect(beforeIds.length).toBe(3);

    // Shift coping -> talks_out, communication -> brainstorm, goal -> venture/social co-design
    const expressiveDraft = {
      copingId: 'cope-talk',
      commId: 'comm-brainstorm',
      goalId: 'goal-venture',
      lookingFor: ['project', 'friend', 'conversation'] as typeof baselineDraft.lookingFor,
    };

    const overrides = buildWhatIfOverridesFromDraft(aarav, expressiveDraft);
    const simulatedAnchor = { ...aarav, ...overrides };
    const afterAll = rankAllCandidates(simulatedAnchor, pool, 'all');
    const afterResult = evaluateDiscoveryMatches(simulatedAnchor, pool, 'all');
    const afterIds = afterResult.matches.map((m) => m.candidate.id);
    const diffMsg = describeWhatIfShift(baselineResult.matches, afterResult.matches, expressiveDraft);

    expect(afterResult.matches.length).toBe(3);
    // Live Top-3 order genuinely reorders (e.g., Rohan/Zainab surge into Top 3) and Meera improves overall rank
    expect(afterIds).not.toEqual(beforeIds);
    const meeraBefore = baselineAll.findIndex((m) => m.candidate.id === 'meera');
    const meeraAfter = afterAll.findIndex((m) => m.candidate.id === 'meera');
    expect(meeraAfter).toBeLessThan(meeraBefore);
    expect(diffMsg).toContain(afterResult.matches[0].candidate.displayName);
    expect(/\d+\s*%/.test(diffMsg)).toBe(false);
  });
});
