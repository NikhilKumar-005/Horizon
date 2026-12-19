import { describe, expect, it } from 'vitest';
import {
  CRISIS_SUPPORT_REPLY,
  GUIDE_STANCE_BANK,
  GUIDE_TOPIC_FLOW,
  detectCrisisSignal,
  stanceAcknowledgmentReply,
  stepScriptedGuide,
} from '../guideFallback';
import type { MbtiAssessmentProfile } from '../../types/horizon';

const SAMPLE_MBTI_J: MbtiAssessmentProfile = {
  mode: 'quick',
  dims: {
    EI: { pole: 'I', lean: 0.6, clarity: 'Clear' },
    SN: { pole: 'N', lean: 0.5, clarity: 'Moderate' },
    TF: { pole: 'T', lean: -0.4, clarity: 'Moderate' },
    JP: { pole: 'J', lean: -0.7, clarity: 'Clear' },
  },
  disputed: [],
  contextNotes: [],
  softLetters: 'INTJ',
};

describe('Act 2 Guide Scripted Fallback', () => {
  it('covers all 7 core conversation themes cleanly', () => {
    expect(GUIDE_TOPIC_FLOW).toHaveLength(7);
    const themes = GUIDE_TOPIC_FLOW.map((t) => t.theme);
    expect(new Set(themes)).toEqual(
      new Set([
        'Values',
        'Under stress',
        'Communication',
        'Disagreement',
        'Growth',
        'What I want from connections',
        'Goals',
      ])
    );
  });

  it('extracts a verbatim quoted insight grounded strictly in user words and advances uncovered topics', () => {
    const text =
      'Honesty matters far more to me than keeping comfortable silence, especially when a friend is drifting off course.';
    const res = stepScriptedGuide({
      userText: text,
      currentTopic: 'values',
      coveredTopics: [],
      usedDeepFollowUpTopics: [],
      exchangeCount: 0,
      mbtiResult: SAMPLE_MBTI_J,
      crossCheckedDims: [],
      resolvingCrossCheckDim: null,
    });

    expect(res.crisisTriggered).toBe(false);
    expect(res.extractedInsight).not.toBeNull();
    expect(res.extractedInsight?.quote).toBe(text);
    expect(res.extractedInsight?.visibility).toBe('matching_only');
    expect(res.markTopicCovered).toBe('values');
    expect(res.guideReply.length).toBeGreaterThan(20);
  });

  it('raises a soft MBTI cross-check when free text diverges from Act 1 or when a dimension is disputed, and stores confirmation as userConfirmed', () => {
    // User scored J on Act 1, yet writes spontaneous phrasing
    const diverge = stepScriptedGuide({
      userText: 'Honest truth: I usually just wing it at the last minute and love spontaneous detours.',
      currentTopic: 'difficult_moment',
      coveredTopics: ['values'],
      usedDeepFollowUpTopics: [],
      exchangeCount: 2,
      mbtiResult: SAMPLE_MBTI_J,
      crossCheckedDims: [],
      resolvingCrossCheckDim: null,
    });

    expect(diverge.crossCheckTriggeredDim).toBe('JP');
    expect(diverge.guideReply.toLowerCase()).toContain('planning ahead');

    // User clarifies -> userConfirmed true, never tells them they are "actually" a label
    const resolved = stepScriptedGuide({
      userText: 'Honestly spontaneous fits how I actually work day to day.',
      currentTopic: 'difficult_moment',
      coveredTopics: ['values', 'difficult_moment'],
      usedDeepFollowUpTopics: [],
      exchangeCount: 3,
      mbtiResult: SAMPLE_MBTI_J,
      crossCheckedDims: ['JP'],
      resolvingCrossCheckDim: 'JP',
    });

    expect(resolved.resolvedCrossCheckDim).toBe('JP');
    expect(resolved.extractedInsight?.userConfirmed).toBe(true);
    expect(resolved.guideReply.toLowerCase()).toContain('lived reality');
  });

  it('handles privacy chips ("I’d rather not say" and "Skip") respectfully without inventing traits', () => {
    const privateRes = stepScriptedGuide({
      userText: '',
      actionChip: 'rather_not_say',
      currentTopic: 'disagreement',
      coveredTopics: ['values', 'difficult_moment'],
      usedDeepFollowUpTopics: [],
      exchangeCount: 2,
      mbtiResult: null,
      crossCheckedDims: [],
      resolvingCrossCheckDim: null,
    });

    expect(privateRes.extractedInsight).toBeNull();
    expect(privateRes.markTopicCovered).toBe('disagreement');
    expect(privateRes.nextTopic).not.toBe('disagreement');
    expect(privateRes.guideReply).toContain('leave that private');
  });

  it('immediately halts assessment on self-harm / crisis phrasing and extracts ZERO personality traits', () => {
    const crisisText = 'Honestly lately I feel like I want to die and hurt myself.';
    expect(detectCrisisSignal(crisisText)).toBe(true);

    const out = stepScriptedGuide({
      userText: crisisText,
      currentTopic: 'difficult_moment',
      coveredTopics: ['values'],
      usedDeepFollowUpTopics: [],
      exchangeCount: 2,
      mbtiResult: SAMPLE_MBTI_J,
      crossCheckedDims: [],
      resolvingCrossCheckDim: null,
    });

    expect(out.crisisTriggered).toBe(true);
    expect(out.extractedInsight).toBeNull();
    expect(out.markTopicCovered).toBeUndefined();
    expect(out.guideReply).toBe(CRISIS_SUPPORT_REPLY);
    expect(out.guideReply).toContain('988');
  });

  it('interleaves curated Stance Cards (Agree/Disagree/Mixed + reasoning) without repeating already emitted cards', () => {
    expect(GUIDE_STANCE_BANK.length).toBeGreaterThanOrEqual(4);

    const turnRes = stepScriptedGuide({
      userText: 'I want collaborators who tell me clearly when a proof breaks instead of nodding along.',
      currentTopic: 'values',
      coveredTopics: [],
      usedDeepFollowUpTopics: [],
      exchangeCount: 1,
      mbtiResult: null,
      crossCheckedDims: [],
      resolvingCrossCheckDim: null,
      emittedStanceIds: [],
    });

    expect(turnRes.emitStanceCard?.statementId).toBe(GUIDE_STANCE_BANK[0].statementId);

    const ack = stanceAcknowledgmentReply('mixed', 'Depends whether timing and trust exist first.', 'support_rhythm');
    expect(ack.toLowerCase()).toContain('refused a flat yes or no');
  });
});
