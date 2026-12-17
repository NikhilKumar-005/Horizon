import { describe, expect, it } from 'vitest';
import {
  DEMO_LOGIN_PERSONAS,
  DEMO_STUDENTS,
  DEMO_UNIVERSITY_NAME,
  findStudentById,
} from '../../data/demoStudents';
import { evaluatePhilosophicalAlignment } from '../philosophicalAlignment';
import { evaluateComplementaryDynamics } from '../complementaryDynamics';
import { assessAnchorConfidence } from '../confidence';
import { evaluateDiscoveryMatches, rankAllCandidates } from '../ranker';
import type { MatchExplanationCard, StudentProfile } from '../types';

function collectCardTextStrings(card: MatchExplanationCard): string[] {
  const strings: string[] = [card.headline, card.whyMightConnect, card.evidenceTierLabel];
  const sections = [
    card.sharedGround,
    card.alignedPerspectives,
    card.complementaryDynamics,
    card.differencesToNotice,
    card.practicalReadiness,
  ];
  for (const list of sections) {
    for (const item of list) {
      strings.push(
        item.claim,
        item.fromAnswers.anchorField,
        item.fromAnswers.anchorQuote,
        item.fromAnswers.candidateField,
        item.fromAnswers.candidateQuote
      );
    }
  }
  for (const starter of card.conversationStarters) {
    strings.push(
      starter.prompt,
      starter.fromAnswers.anchorField,
      starter.fromAnswers.anchorQuote,
      starter.fromAnswers.candidateField,
      starter.fromAnswers.candidateQuote
    );
  }
  return strings;
}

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

  it('hydrates all 30 active seed profiles with mbtiProfile, 4-6 insights, and 4-5 stances while keeping Sam thin', () => {
    for (const student of DEMO_STUDENTS) {
      expect(student.mbtiProfile).toBeDefined();
      if (student.id === 'sam') {
        expect(student.insights).toHaveLength(0);
        expect(student.stances).toHaveLength(0);
      } else {
        expect(student.insights!.length).toBeGreaterThanOrEqual(4);
        expect(student.insights!.length).toBeLessThanOrEqual(6);
        expect(student.stances!.length).toBeGreaterThanOrEqual(4);
        expect(student.stances!.length).toBeLessThanOrEqual(5);
      }
    }
  });

  it('(1) scores same stance position with different reasoning lower than same position with matching reasoning', () => {
    const aarav = findStudentById('aarav')!;
    const aClean: StudentProfile = {
      ...aarav,
      values: [],
      insights: [],
      conflictStyle: '',
      stances: [
        {
          statementId: 'st-honesty',
          statement: 'Honesty matters more than keeping the peace.',
          position: 'agree',
          reasoning: 'Respectful candor protects trust long-term while quiet resentment erodes friendships.',
          visibility: 'quotable',
        },
      ],
    };
    const sameReasonPartner: StudentProfile = {
      ...aClean,
      id: 'same-r',
      stances: [
        {
          statementId: 'st-honesty',
          statement: 'Honesty matters more than keeping the peace.',
          position: 'agree',
          reasoning: 'Candid honesty sustains trust long-term and keeps silent resentment from growing.',
          visibility: 'quotable',
        },
      ],
    };
    const diffReasonPartner: StudentProfile = {
      ...aClean,
      id: 'diff-r',
      stances: [
        {
          statementId: 'st-honesty',
          statement: 'Honesty matters more than keeping the peace.',
          position: 'agree',
          reasoning: 'Aggressive speed filters slow classmates out of the leaderboard early.',
          visibility: 'quotable',
        },
      ],
    };

    const deep = evaluatePhilosophicalAlignment(aClean, sameReasonPartner);
    const shallow = evaluatePhilosophicalAlignment(aClean, diffReasonPartner);
    expect(deep.internalScore).toBeGreaterThan(shallow.internalScore);
  });

  it('(2) surfaces a complementary evidence item when opposing stances carry curious, respectful reasoning', () => {
    const aarav = findStudentById('aarav')!;
    const talia = findStudentById('talia')!;
    // Aarav agrees on 'st-disagree' with curious reasoning; Talia disagrees with curious, respectful reasoning
    const comp = evaluateComplementaryDynamics(aarav, talia);
    const stanceCompEv = comp.evidence.find(
      (e) => e.section === 'complementaryDynamics' && e.claim.includes('Perspective contrast'.toLowerCase()) || e.claim.includes('perspective contrast')
    );
    expect(stanceCompEv).toBeDefined();
    expect(stanceCompEv?.kind).toBe('positive');
  });

  it('(3) down-weights a disputed MBTI dimension relative to an undisputed dimension in Complementary Dynamics', () => {
    const baseA: StudentProfile = {
      ...findStudentById('aarav')!,
      id: 'a-base',
      strengths: ['Systems clarity'],
      growthAreas: ['Open exploration'],
      copingStyle: 'Needs quiet space first',
      insights: [],
      stances: [],
      mbti: 'INTJ',
      mbtiProfile: {
        mode: 'quick',
        softLetters: 'INTJ',
        disputed: [],
        contextNotes: [],
        dims: {
          EI: { pole: 'I', lean: 0.6, clarity: 'Clear', userDisputed: false },
          SN: { pole: 'N', lean: 0.6, clarity: 'Clear', userDisputed: false },
          TF: { pole: 'T', lean: -0.6, clarity: 'Clear', userDisputed: false },
          JP: { pole: 'J', lean: -0.6, clarity: 'Clear', userDisputed: false },
        },
      },
    };
    const partnerB: StudentProfile = {
      ...baseA,
      id: 'b-base',
      strengths: ['Exploratory empathy'],
      growthAreas: ['Systems clarity'],
      copingStyle: 'Quiet patient listener',
      mbti: 'ENFP',
      mbtiProfile: {
        mode: 'quick',
        softLetters: 'ENFP',
        disputed: [],
        contextNotes: [],
        dims: {
          EI: { pole: 'E', lean: -0.6, clarity: 'Clear', userDisputed: false },
          SN: { pole: 'N', lean: 0.6, clarity: 'Clear', userDisputed: false },
          TF: { pole: 'F', lean: 0.6, clarity: 'Clear', userDisputed: false },
          JP: { pole: 'P', lean: 0.6, clarity: 'Clear', userDisputed: false },
        },
      },
    };
    const disputedA: StudentProfile = {
      ...baseA,
      mbtiProfile: {
        ...baseA.mbtiProfile!,
        disputed: ['TF'],
        dims: {
          ...baseA.mbtiProfile!.dims,
          TF: { ...baseA.mbtiProfile!.dims.TF, userDisputed: true },
        },
      },
    };

    const resUndisputed = evaluateComplementaryDynamics(baseA, partnerB);
    const resDisputed = evaluateComplementaryDynamics(disputedA, partnerB);
    expect(resUndisputed.internalScore).toBeGreaterThan(resDisputed.internalScore);
  });

  it('(4) triggers insufficient-evidence on contradictory heavily disputed profile lacking Guide stories', () => {
    const contradictoryProfile: StudentProfile = {
      ...findStudentById('aarav')!,
      id: 'contradictory',
      insights: [],
      stances: [],
      mbtiProfile: {
        mode: 'quick',
        softLetters: 'INTJ',
        disputed: ['EI', 'TF', 'JP'],
        contextNotes: [],
        dims: {
          EI: { pole: 'I', lean: 0.5, clarity: 'Slight', userDisputed: true },
          SN: { pole: 'N', lean: 0.5, clarity: 'Moderate', userDisputed: false },
          TF: { pole: 'T', lean: -0.5, clarity: 'Slight', userDisputed: true },
          JP: { pole: 'J', lean: -0.5, clarity: 'Slight', userDisputed: true },
        },
      },
    };

    const conf = assessAnchorConfidence(contradictoryProfile);
    expect(conf.insufficientEvidence).toBe(true);
    expect(conf.tier).toBe('Emerging');

    const res = evaluateDiscoveryMatches(contradictoryProfile, DEMO_STUDENTS, 'all');
    expect(res.insufficientEvidence).toBe(true);
  });

  it('(5) never leaks verbatim matching_only quotes into match card strings and preserves zero percentages', () => {
    const secretSentence = 'PRIVATE-UNQUOTED-SECRET- Coping with exam panic secretly at 3am.';
    const aarav = findStudentById('aarav')!;
    const privateAarav: StudentProfile = {
      ...aarav,
      insights: [
        {
          id: 'priv-stress',
          theme: 'Under stress',
          interpretation: 'Takes quiet personal space during exam stress',
          quote: secretSentence,
          userConfirmed: true,
          visibility: 'matching_only',
        },
        ...(aarav.insights?.filter((i) => i.theme !== 'Under stress') ?? []),
      ],
    };

    const res = evaluateDiscoveryMatches(privateAarav, DEMO_STUDENTS, 'all');
    expect(res.insufficientEvidence).toBe(false);

    for (const m of res.matches) {
      const strs = collectCardTextStrings(m.card);
      const joined = strs.join('\n');
      expect(joined).not.toContain(secretSentence);
      expect(joined).not.toMatch(/\d+%/);
    }

    // Confirm at least one evidence item marks anchorVisibility === 'matching_only' cleanly
    const hasPrivateTag = res.matches.some((m) =>
      [...m.card.complementaryDynamics, ...m.card.differencesToNotice].some(
        (ev) => ev.fromAnswers.anchorVisibility === 'matching_only'
      )
    );
    expect(hasPrivateTag).toBe(true);
  });
});
