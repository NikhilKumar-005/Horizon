import { describe, expect, it } from 'vitest';
import {
  DEMO_LOGIN_PERSONAS,
  DEMO_STUDENTS,
  DEMO_UNIVERSITY_NAME,
  findStudentById,
} from '../../data/demoStudents';
import { assessAnchorConfidence } from '../confidence';
import { evaluateDiscoveryMatches, rankAllCandidates } from '../ranker';
import { collectCardTextStrings } from './testHelpers';
import type { StudentProfile } from '../../types/horizon';

describe('HORIZON Demo Seed Data', () => {
  it('contains 31 fictional students (6 login personas + 25 pool) at Horizon Demo University with no gender/photo fields', () => {
    expect(DEMO_STUDENTS).toHaveLength(31);
    expect(DEMO_LOGIN_PERSONAS).toHaveLength(6);

    const loginIds = DEMO_LOGIN_PERSONAS.map((p) => p.id);
    expect(loginIds).toEqual(['aarav', 'meera', 'kabir', 'zoya', 'rohan', 'sam']);

    for (const student of DEMO_STUDENTS) {
      expect(student.university).toBe(DEMO_UNIVERSITY_NAME);
      const record = student as unknown as Record<string, unknown>;
      expect('gender' in record).toBe(false);
      expect('photo' in record).toBe(false);
      expect('avatarUrl' in record).toBe(false);
      expect(student.orbSignature.warmHex).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(student.orbSignature.coolHex).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });
});

describe('HORIZON 6-Stage Explainable Matching Engine', () => {
  const fullPersonas = ['aarav', 'meera', 'kabir', 'zoya', 'rohan'] as const;

  it.each(fullPersonas)(
    'returns 3 grounded, meaningfully distinct matches across archetypes for %s',
    (personaId) => {
      const anchor = findStudentById(personaId);
      expect(anchor).toBeDefined();
      const result = evaluateDiscoveryMatches(anchor!, DEMO_STUDENTS, 'all');

      expect(result.insufficientEvidence).toBe(false);
      expect(result.matches).toHaveLength(3);
      expect(result.evaluatedCount).toBeGreaterThanOrEqual(5);

      const archetypes = result.matches.map((m) => m.card.leadArchetype);
      expect(new Set(archetypes).size).toBe(3);

      // Verify candidate uniqueness, 6-stage diagnostics, source-backed claims, and zero percentages
      const candidateIds = result.matches.map((m) => m.candidate.id);
      expect(new Set(candidateIds).size).toBe(3);
      expect(candidateIds).not.toContain(personaId);

      for (const match of result.matches) {
        expect(match.stages).toHaveLength(6);
        expect(match.card.conversationStarters.length).toBeGreaterThanOrEqual(1);

        const allStrings = collectCardTextStrings(match.card);
        for (const text of allStrings) {
          expect(text).not.toMatch(/\d+%/);
          expect(text.toLowerCase()).not.toContain('compatibility score');
        }

        const evidenceItems = [
          ...match.card.sharedGround,
          ...match.card.alignedPerspectives,
          ...match.card.complementaryDynamics,
          ...match.card.differencesToNotice,
          ...match.card.practicalReadiness,
        ];
        expect(evidenceItems.length).toBeGreaterThanOrEqual(2);
        for (const item of evidenceItems) {
          expect(item.fromAnswers.anchorQuote.trim().length).toBeGreaterThan(0);
          expect(item.fromAnswers.candidateQuote.trim().length).toBeGreaterThan(0);
        }
      }
    }
  );

  it('produces identical deterministic results across repeated evaluations', () => {
    const aarav = findStudentById('aarav')!;
    const run1 = evaluateDiscoveryMatches(aarav, DEMO_STUDENTS, 'all');
    const run2 = evaluateDiscoveryMatches(aarav, DEMO_STUDENTS, 'all');

    expect(run1.matches.map((m) => m.candidate.id)).toEqual(
      run2.matches.map((m) => m.candidate.id)
    );
    expect(run1.matches.map((m) => m.card.whyMightConnect)).toEqual(
      run2.matches.map((m) => m.card.whyMightConnect)
    );
  });

  it('keeps Aarav out of shallow-hobby clashing decoy Karan Malhotra and surfaces strong domain fits', () => {
    const aarav = findStudentById('aarav')!;
    const result = evaluateDiscoveryMatches(aarav, DEMO_STUDENTS, 'all');
    const topIds = result.matches.map((m) => m.candidate.id);

    expect(topIds).not.toContain('karan');

    const fullRanked = rankAllCandidates(aarav, DEMO_STUDENTS, 'all');
    const nadiaRank = fullRanked.findIndex((r) => r.candidate.id === 'nadia');
    const karanRank = fullRanked.findIndex((r) => r.candidate.id === 'karan');
    expect(nadiaRank).toBeGreaterThanOrEqual(0);
    expect(karanRank).toBeGreaterThan(nadiaRank);
  });

  it('dynamically elevates Meera when Aarav shifts coping and communication answers in What-If Lab', () => {
    const aarav = findStudentById('aarav')!;
    const baseline = rankAllCandidates(aarav, DEMO_STUDENTS, 'all');
    const baselineMeeraRank = baseline.findIndex((r) => r.candidate.id === 'meera');

    const shiftedAarav: StudentProfile = {
      ...aarav,
      copingStyle: 'Talks stress out immediately with trusted friends to gain clarity.',
      communicationStyle: 'Talks through half-formed ideas aloud and welcomes spontaneous back-and-forth.',
      lookingFor: ['project', 'conversation', 'study'],
      insights: aarav.insights?.filter(
        (i) => i.theme !== 'Under stress' && i.theme !== 'Communication'
      ),
    };

    const shifted = rankAllCandidates(shiftedAarav, DEMO_STUDENTS, 'all');
    const shiftedMeeraRank = shifted.findIndex((r) => r.candidate.id === 'meera');

    expect(baselineMeeraRank).toBeGreaterThanOrEqual(0);
    expect(shiftedMeeraRank).toBeGreaterThanOrEqual(0);
    expect(shiftedMeeraRank).toBeLessThan(baselineMeeraRank);
  });

  it('triggers insufficient-evidence safeguard for Sam initially and upgrades cleanly once reflections are added', () => {
    const sam = findStudentById('sam')!;
    const baselineConf = assessAnchorConfidence(sam);
    expect(baselineConf.insufficientEvidence).toBe(true);
    expect(baselineConf.tier).toBe('Emerging');

    const baselineDiscovery = evaluateDiscoveryMatches(sam, DEMO_STUDENTS, 'all');
    expect(baselineDiscovery.insufficientEvidence).toBe(true);
    expect(baselineDiscovery.matches).toHaveLength(0);
    expect(baselineDiscovery.gentleNotice).toContain('We need to know you a little better');
    expect(baselineDiscovery.missingPrompts.length).toBeGreaterThanOrEqual(2);

    const enrichedSam: StudentProfile = {
      ...sam,
      answeredCount: 9,
      interests: ['Philosophy of mind', 'Quiet long-distance cycling', 'Indie folk guitar'],
      goals: ['Build a small reading circle around ethics of technology'],
      values: ['Intellectual honesty', 'Careful listening', 'Emotional steadiness'],
      communicationStyle: 'Reflective written thoughts first, then calm unhurried conversation.',
      copingStyle: 'Needs a quiet walk to settle before opening up to a friend.',
      conflictStyle: 'Listens carefully, names shared intent, avoids blame.',
      strengths: ['Thoughtful synthesis', 'Calm listener'],
      growthAreas: ['Speaking up earlier in groups'],
      availabilityWindows: ['Tue evening', 'Sat morning'],
      lookingFor: ['friend', 'conversation', 'study'],
    };

    const enrichedConf = assessAnchorConfidence(enrichedSam);
    expect(enrichedConf.insufficientEvidence).toBe(false);

    const upgradedDiscovery = evaluateDiscoveryMatches(enrichedSam, DEMO_STUDENTS, 'all');
    expect(upgradedDiscovery.insufficientEvidence).toBe(false);
    expect(upgradedDiscovery.matches).toHaveLength(3);
  });
});
