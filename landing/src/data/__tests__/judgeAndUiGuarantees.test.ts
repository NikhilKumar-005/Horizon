import { describe, expect, it } from 'vitest';
import { GUIDE_AUTOFILL_SEQUENCE } from '../guideAutofillSample';
import { DEMO_STUDENTS } from '../demoStudents';
import { ALL_INSIGHT_THEMES, useDemoStore } from '../../store/demoStore';
import { buildProfileFromAssessment } from '../../engine/profileBuilder';
import { evaluateDiscoveryMatches } from '../../engine/ranker';

describe('Judge shortcut & UI privacy/percentage guarantees', () => {
  it('autofill sequence covers all 7 core themes with verbatim quotes & 4 reasoned stances defaulting matching_only', () => {
    const coveredThemes = new Set(GUIDE_AUTOFILL_SEQUENCE.map((s) => s.theme));
    expect(coveredThemes).toEqual(new Set(ALL_INSIGHT_THEMES));

    const stances = GUIDE_AUTOFILL_SEQUENCE.filter((s) => s.stance).map((s) => s.stance!);
    expect(stances.length).toBeGreaterThanOrEqual(4);

    for (const step of GUIDE_AUTOFILL_SEQUENCE) {
      expect(step.userReply.toLowerCase()).toContain(step.insight.quote.toLowerCase());
      expect(step.insight.visibility).toBe('matching_only');
      if (step.stance) {
        expect(step.stance.reasoning.trim().length).toBeGreaterThan(20);
      }
    }
  });

  it('store toggles judgeMode, inspects any persona, and clears only Guide session safely', () => {
    const store = useDemoStore.getState();
    store.resetDemoAll();

    expect(useDemoStore.getState().judgeMode).toBe(false);
    store.toggleJudgeMode(true);
    expect(useDemoStore.getState().judgeMode).toBe(true);

    store.setInspectingStudentId('aarav');
    expect(useDemoStore.getState().inspectingStudentId).toBe('aarav');

    store.recordMbtiAnswer({
      questionId: 'q-1',
      dimension: 'EI',
      direction: 1,
      choiceIndex: 3,
      isDepends: false,
    });
    store.upsertInsight({
      id: 'tmp-1',
      theme: 'Values',
      interpretation: 'Temporary',
      quote: 'Temporary quote text',
      userConfirmed: false,
      visibility: 'matching_only',
    });

    store.clearGuideSession();
    const afterClear = useDemoStore.getState();
    expect(afterClear.assessment.mbti.answers['q-1']).toBeDefined();
    expect(afterClear.assessment.guide.insights).toEqual([]);
  });

  it('never leaks numeric percentages or internal compatibility scores in built cards or demo persona descriptions', () => {
    const builtProfile = buildProfileFromAssessment({
      currentAct: 3,
      dirtyInProgress: false,
      identityDraft: {
        displayName: 'Test Judge Profile',
        program: 'Philosophy & CS',
        year: '2nd year',
      },
      mbti: {
        mode: 'quick',
        answers: {},
        disputedDimensions: [],
        completed: true,
        result: null,
      },
      guide: {
        messages: [],
        coveredTopics: GUIDE_AUTOFILL_SEQUENCE.map((s) => s.topic),
        insights: GUIDE_AUTOFILL_SEQUENCE.map((s) => ({ id: s.id, ...s.insight })),
        stances: GUIDE_AUTOFILL_SEQUENCE.filter((s) => s.stance).map((s) => ({
          ...s.stance!,
          visibility: 'matching_only' as const,
        })),
        exchangeCount: GUIDE_AUTOFILL_SEQUENCE.length,
        crisisTriggered: false,
        pendingCrossCheck: null,
      },
    });

    const result = evaluateDiscoveryMatches(builtProfile, DEMO_STUDENTS, 'all');
    expect(result.insufficientEvidence).toBe(false);
    expect(result.matches.length).toBe(3);

    const pctRegex = /\d+\s*%/;
    for (const m of result.matches) {
      expect(pctRegex.test(m.card.whyMightConnect)).toBe(false);
      expect(pctRegex.test(m.card.evidenceTierLabel)).toBe(false);
      for (const item of [
        ...m.card.sharedGround,
        ...m.card.alignedPerspectives,
        ...m.card.complementaryDynamics,
        ...m.card.practicalReadiness,
      ]) {
        expect(pctRegex.test(item.claim)).toBe(false);
        expect(pctRegex.test(item.fromAnswers.anchorQuote)).toBe(false);
        expect(pctRegex.test(item.fromAnswers.candidateQuote)).toBe(false);
      }
      for (const starter of m.card.conversationStarters) {
        expect(pctRegex.test(starter.prompt)).toBe(false);
        expect(pctRegex.test(starter.fromAnswers.anchorQuote)).toBe(false);
      }
    }

    for (const student of DEMO_STUDENTS) {
      expect('gender' in student).toBe(false);
      expect('photo' in student).toBe(false);
    }
  });
});
