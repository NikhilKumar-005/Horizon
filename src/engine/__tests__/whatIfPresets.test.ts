import { describe, expect, it } from 'vitest';
import aaravBundle from '../../../public/demo-data/personas/aarav.json';
import { findStudentById } from '../../data/demoStudents';
import type { ApiMatchResponse } from '../../lib/horizonApiClient';
import { mapMatchResponseToDiscovery } from '../../lib/horizonMappers';
import {
  buildWhatIfOverridesFromDraft,
  deriveInitialWhatIfDraft,
  describeWhatIfShift,
} from '../whatIfPresets';

describe('What-If Simulation Presets & Shift Descriptions', () => {
  it('derives baseline draft matching Aarav and formats plain-language shift notes without percentages', () => {
    const aarav = findStudentById('aarav')!;
    const baselineDraft = deriveInitialWhatIfDraft(aarav);
    expect(baselineDraft.copingId).toBe('cope-space');

    const expressiveDraft = {
      copingId: 'cope-talk',
      commId: 'comm-brainstorm',
      goalId: 'goal-venture',
      lookingFor: ['project', 'friend', 'conversation'] as typeof baselineDraft.lookingFor,
    };

    const overrides = buildWhatIfOverridesFromDraft(aarav, expressiveDraft);
    expect(overrides.copingStyle).toBeTruthy();
    expect(overrides.insights?.length).toBeGreaterThanOrEqual(3);

    const baselineDiscovery = mapMatchResponseToDiscovery(
      aaravBundle.matchByMode.all as unknown as ApiMatchResponse
    );
    const shiftedDiscovery = mapMatchResponseToDiscovery(
      aaravBundle.whatIfShifts['cope-talk'].result as unknown as ApiMatchResponse
    );
    const diffMsg = describeWhatIfShift(
      baselineDiscovery.matches,
      shiftedDiscovery.matches,
      expressiveDraft
    );

    expect(shiftedDiscovery.matches.length).toBe(3);
    expect(/\d+\s*%/.test(diffMsg)).toBe(false);
  });
});
