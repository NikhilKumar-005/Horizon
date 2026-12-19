import { describe, expect, it } from 'vitest';
import {
  buildProfileFromAssessment,
  computeAssessmentDepthTier,
} from '../profileBuilder';
import type { AssessmentState } from '../../lib/demoStore';
import type { StudentInsight, StudentStance } from '../../types/horizon';

function makeInsights(count: number, confirmed = false): StudentInsight[] {
  const themes: StudentInsight['theme'][] = [
    'Values',
    'Under stress',
    'Communication',
    'Disagreement',
    'Growth',
    'Goals',
  ];
  return Array.from({ length: count }, (_, idx) => ({
    id: `i-${idx}`,
    theme: themes[idx % themes.length],
    interpretation: `Meaningful pattern #${idx + 1}`,
    quote: `A detailed real sentence from this semester reflecting specifically on moment number ${idx + 1}.`,
    userConfirmed: confirmed,
    visibility: idx === 0 ? 'quotable' : 'matching_only',
  }));
}

function makeStances(count: number): StudentStance[] {
  return Array.from({ length: count }, (_, idx) => ({
    statementId: `st-${idx}`,
    statement: `Sample statement ${idx}`,
    position: idx % 2 === 0 ? 'agree' : 'mixed',
    reasoning: `Thoughtful explanation for statement ${idx} focusing on context and respect.`,
    visibility: 'matching_only',
  }));
}

describe('Act 3 Profile Builder & Evidence Depth Tier', () => {
  it('computes Emerging, Solid, and Strong qualitative evidence tiers from depth accurately', () => {
    const emerging = computeAssessmentDepthTier(makeInsights(1), [], 1);
    expect(emerging.tier).toBe('Emerging');

    const solid = computeAssessmentDepthTier(makeInsights(3), makeStances(1), 3);
    expect(solid.tier).toBe('Solid');

    const strong = computeAssessmentDepthTier(makeInsights(5, true), makeStances(3), 6);
    expect(strong.tier).toBe('Strong');
  });

  it('builds a complete StudentProfile from 3-act assessment preserving quotable/matching_only visibility and zero gender/photo fields', () => {
    const assessment: AssessmentState = {
      currentAct: 3,
      dirtyInProgress: true,
      identityDraft: { displayName: 'Elena R', program: 'Philosophy', year: '4th year' },
      mbti: {
        mode: 'quick',
        answers: {},
        disputedDimensions: ['JP'],
        completed: true,
        result: {
          mode: 'quick',
          dims: {
            EI: { pole: 'I', lean: 0.5, clarity: 'Moderate' },
            SN: { pole: 'N', lean: 0.6, clarity: 'Clear' },
            TF: { pole: 'F', lean: 0.4, clarity: 'Moderate' },
            JP: { pole: 'J', lean: -0.35, clarity: 'Moderate', userDisputed: true },
          },
          disputed: ['JP'],
          contextNotes: [],
          softLetters: 'INFJ',
        },
      },
      guide: {
        messages: [],
        coveredTopics: ['values', 'difficult_moment'],
        insights: makeInsights(5, true),
        stances: makeStances(3),
        exchangeCount: 6,
        crisisTriggered: false,
        pendingCrossCheck: null,
      },
    };

    const profile = buildProfileFromAssessment(assessment, {
      lookingFor: ['conversation', 'study'],
      availabilityWindows: ['sunday afternoons'],
    });

    expect(profile.displayName).toBe('Elena R');
    expect(profile.mbtiProfile?.disputed).toEqual(['JP']);
    expect(profile.insights?.[0].visibility).toBe('quotable');
    expect(profile.insights?.[1].visibility).toBe('matching_only');
    expect(profile.stances).toHaveLength(3);
    expect(profile.lookingFor).toEqual(['conversation', 'study']);

    const raw = profile as unknown as Record<string, unknown>;
    expect('gender' in raw).toBe(false);
    expect('photo' in raw).toBe(false);
  });
});
