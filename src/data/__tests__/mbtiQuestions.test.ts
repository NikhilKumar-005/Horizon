import { describe, expect, it } from 'vitest';
import {
  MBTI_SCENARIO_QUESTIONS,
  scoreMbtiAssessment,
  type MbtiAnswerInput,
} from '../mbtiQuestions';
import type { MbtiDimension } from '../../types/horizon';

describe('Act 1 Original MBTI-style Question Bank & Scorer', () => {
  it('balances dimensions equally in both Quick (20) and Full (40) modes with mixed directions', () => {
    expect(MBTI_SCENARIO_QUESTIONS).toHaveLength(40);

    const quick = MBTI_SCENARIO_QUESTIONS.slice(0, 20);
    const full = MBTI_SCENARIO_QUESTIONS;

    const dims: MbtiDimension[] = ['EI', 'SN', 'TF', 'JP'];
    for (const d of dims) {
      const quickItems = quick.filter((q) => q.dimension === d);
      const fullItems = full.filter((q) => q.dimension === d);
      expect(quickItems).toHaveLength(5);
      expect(fullItems).toHaveLength(10);

      // Every dimension must have mixed directions (+1 and -1)
      expect(quickItems.some((q) => q.direction === 1)).toBe(true);
      expect(quickItems.some((q) => q.direction === -1)).toBe(true);
      expect(fullItems.filter((q) => q.direction === 1)).toHaveLength(5);
      expect(fullItems.filter((q) => q.direction === -1)).toHaveLength(5);
    }
  });

  it('never uses raw MBTI clinical/brand wording inside scenario prompts', () => {
    for (const q of MBTI_SCENARIO_QUESTIONS) {
      const text = `${q.prompt} ${q.leftBehavior} ${q.rightBehavior}`.toLowerCase();
      expect(text).not.toContain('myers-briggs');
      expect(text).not.toContain('16personalities');
      expect(text).not.toContain('mbti');
    }
  });

  it('computes directional leans, clarity labels (Slight/Moderate/Clear), and preserves "It depends" without skewing scores', () => {
    const quick = MBTI_SCENARIO_QUESTIONS.slice(0, 20);
    const answers: Record<string, MbtiAnswerInput> = {};

    for (const q of quick) {
      if (q.dimension === 'EI') {
        // Pick the I side cleanly on all 5 EI items regardless of direction
        const idx = q.direction === 1 ? 4 : 0;
        answers[q.id] = { questionId: q.id, dimension: 'EI', direction: q.direction, choiceIndex: idx, isDepends: false };
      } else if (q.dimension === 'SN') {
        // Middle (balanced 'X') -> Slight lean clarity
        answers[q.id] = { questionId: q.id, dimension: 'SN', direction: q.direction, choiceIndex: 2, isDepends: false };
      } else if (q.dimension === 'TF') {
        // Make 1 TF item "It depends" with custom nuance, and mild +F on others
        const isFirstTf = q.id === 'q3-tf';
        answers[q.id] = {
          questionId: q.id,
          dimension: 'TF',
          direction: q.direction,
          choiceIndex: isFirstTf ? 2 : q.direction === 1 ? 3 : 1,
          isDepends: isFirstTf,
          dependsNote: isFirstTf ? 'Depends on how close we are as friends.' : undefined,
        };
      } else {
        // JP mild lean toward P (~0.4 -> Moderate)
        answers[q.id] = {
          questionId: q.id,
          dimension: 'JP',
          direction: q.direction,
          choiceIndex: q.direction === 1 ? 3 : 1,
          isDepends: false,
        };
      }
    }

    const res = scoreMbtiAssessment(answers, ['JP'], 'quick');
    expect(res.dims.EI.pole).toBe('I');
    expect(res.dims.EI.clarity).toBe('Clear');
    expect(res.dims.SN.pole).toBe('X');
    expect(res.dims.SN.clarity).toBe('Slight');
    expect(res.dims.TF.pole).toBe('F');
    expect(res.dims.JP.pole).toBe('P');
    expect(res.dims.JP.clarity).toBe('Moderate');
    expect(res.dims.JP.userDisputed).toBe(true);
    expect(res.disputed).toEqual(['JP']);
    expect(res.contextNotes).toHaveLength(1);
    expect(res.contextNotes[0].note).toContain('how close we are');
  });
});
