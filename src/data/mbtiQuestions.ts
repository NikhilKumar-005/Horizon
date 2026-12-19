import type {
  MbtiAssessmentProfile,
  MbtiClarity,
  MbtiContextNote,
  MbtiDimension,
  MbtiDimensionResult,
  MbtiPole,
} from '../types/horizon';
import { MBTI_ITEMS_EXTENDED } from './mbtiItemsExtended';
import {
  MBTI_ITEMS_QUICK,
  type MbtiAnswerInput,
  type MbtiScenarioQuestion,
} from './mbtiItemsQuick';

export type { MbtiAnswerInput, MbtiScenarioQuestion };

export const ACT1_BREATHER_LINES: string[] = [
  'Answer from what you actually do on an ordinary Tuesday — not what sounds impressive.',
  'Notice which choices made you pause — the Guide will ask about those nuances next.',
  'Halfway. Nothing here is right or wrong.',
  'Last set for this sketch. Take it light; you get to correct anything you disagree with.',
  'Going deeper adds sharper contrast across gray areas.',
  'Halfway through the deep set. Think of real moments from this semester.',
  'Almost done with the tendencies sketch — nuance over labels.',
  'Final questions before we draw the four spectrum lines.',
];

// 40 100% original campus/everyday situations (20 Quick + 20 Full expansion).
export const MBTI_SCENARIO_QUESTIONS: MbtiScenarioQuestion[] = [
  ...MBTI_ITEMS_QUICK,
  ...MBTI_ITEMS_EXTENDED,
];

export const DIMENSION_LABELS: Record<
  MbtiDimension,
  {
    title: string;
    leftName: string;
    rightName: string;
    leftPole: Exclude<MbtiPole, 'X'>;
    rightPole: Exclude<MbtiPole, 'X'>;
  }
> = {
  EI: {
    title: 'Where energy recharges',
    leftName: 'Extraversion (Outward)',
    rightName: 'Introversion (Inward)',
    leftPole: 'E',
    rightPole: 'I',
  },
  SN: {
    title: 'How information lands',
    leftName: 'Sensing (Grounded)',
    rightName: 'Intuition (Patterns)',
    leftPole: 'S',
    rightPole: 'N',
  },
  TF: {
    title: 'How hard calls get weighed',
    leftName: 'Thinking (Criteria)',
    rightName: 'Feeling (Impact)',
    leftPole: 'T',
    rightPole: 'F',
  },
  JP: {
    title: 'How life stays organized',
    leftName: 'Judging (Settled)',
    rightName: 'Perceiving (Open)',
    leftPole: 'J',
    rightPole: 'P',
  },
};

function clarityFromMagnitude(absLean: number): MbtiClarity {
  if (absLean >= 0.58) return 'Clear';
  if (absLean >= 0.28) return 'Moderate';
  return 'Slight';
}

export function scoreMbtiAssessment(
  answers: Record<string, MbtiAnswerInput>,
  disputed: MbtiDimension[],
  mode: 'quick' | 'full',
  questionPool: MbtiScenarioQuestion[] = MBTI_SCENARIO_QUESTIONS
): MbtiAssessmentProfile {
  const activeQuestions =
    mode === 'quick' ? questionPool.slice(0, 20) : questionPool.slice(0, 40);

  const totals: Record<MbtiDimension, { sum: number; count: number }> = {
    EI: { sum: 0, count: 0 },
    SN: { sum: 0, count: 0 },
    TF: { sum: 0, count: 0 },
    JP: { sum: 0, count: 0 },
  };

  const contextNotes: MbtiContextNote[] = [];

  for (const q of activeQuestions) {
    const ans = answers[q.id];
    if (!ans) continue;

    if (ans.isDepends) {
      contextNotes.push({
        questionId: q.id,
        prompt: q.prompt,
        note: (ans.dependsNote ?? '').trim() || 'Marked "It depends" — context shapes this response.',
      });
      continue;
    }

    // choiceIndex in 0..4 maps to -1 .. +1
    const rawStep = (ans.choiceIndex - 2) / 2;
    // q.direction = +1: left is E/S/T/J (-), right is I/N/F/P (+)
    // q.direction = -1: left is I/N/F/P (+), right is E/S/T/J (-)
    const contribution = rawStep * q.direction;
    totals[q.dimension].sum += contribution;
    totals[q.dimension].count += 1;
  }

  const dims = {} as Record<MbtiDimension, MbtiDimensionResult>;
  const orderedDims: MbtiDimension[] = ['EI', 'SN', 'TF', 'JP'];
  let softLetters = '';

  for (const dim of orderedDims) {
    const { sum, count } = totals[dim];
    const lean = count > 0 ? Math.max(-1, Math.min(1, sum / count)) : 0;
    const absLean = Math.abs(lean);
    const meta = DIMENSION_LABELS[dim];

    // Treat near-zero margin (< 0.04) cleanly as 'X' balanced rather than forcing a side
    const pole: MbtiPole =
      absLean < 0.04 ? 'X' : lean < 0 ? meta.leftPole : meta.rightPole;

    dims[dim] = {
      pole,
      lean: Number(lean.toFixed(3)),
      clarity: clarityFromMagnitude(absLean),
      userDisputed: disputed.includes(dim),
    };

    softLetters += pole;
  }

  return {
    mode,
    dims,
    disputed: [...disputed],
    contextNotes,
    softLetters,
  };
}
