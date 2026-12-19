import { describe, expect, it } from 'vitest';
import { DEMO_STUDENTS, findStudentById } from '../../data/demoStudents';
import { evaluatePhilosophicalAlignment } from '../philosophicalAlignment';
import { evaluateComplementaryDynamics } from '../complementaryDynamics';
import { assessAnchorConfidence } from '../confidence';
import { evaluateDiscoveryMatches } from '../ranker';
import { collectCardTextStrings } from './testHelpers';
import type { StudentProfile } from '../../types/horizon';

describe('HORIZON Conversational Evidence, Stances & Consent Engine', () => {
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
      (e) =>
        (e.section === 'complementaryDynamics' && e.claim.includes('Perspective contrast'.toLowerCase())) ||
        e.claim.includes('perspective contrast')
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
