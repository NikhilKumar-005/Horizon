import { GUIDE_STANCE_BANK } from '../engine/guideFallback';
import type {
  MbtiAssessmentProfile,
  MbtiClarity,
  MbtiDimension,
  MbtiPole,
  StudentInsight,
  StudentProfile,
  StudentStance,
} from '../types/horizon';
import type {
  InsightSpec,
  RichStudentSupplement,
  StanceSpec,
} from './depth/depthTypes';
import { SUPPLEMENTS_PART_1 } from './depth/supplementsPart1';
import { SUPPLEMENTS_PART_2 } from './depth/supplementsPart2';
import { SUPPLEMENTS_PART_3 } from './depth/supplementsPart3';
import { SUPPLEMENTS_PART_4 } from './depth/supplementsPart4';
import { SUPPLEMENTS_PART_5 } from './depth/supplementsPart5';

function makeMbtiProfile(
  mbti: string,
  disputed: MbtiDimension[] = [],
  contextNotes: { questionId: string; prompt: string; note: string }[] = []
): MbtiAssessmentProfile {
  const letters = mbti.length === 4 ? mbti : 'XXXX';
  const mapDim = (
    dim: MbtiDimension,
    ch: string,
    left: Exclude<MbtiPole, 'X'>,
    clarity: MbtiClarity
  ) => ({
    pole: (ch === left || ch === 'X' ? ch : ch) as MbtiPole,
    lean: ch === 'X' ? 0 : ch === left ? -0.62 : 0.62,
    clarity,
    userDisputed: disputed.includes(dim),
  });

  return {
    mode: 'quick',
    dims: {
      EI: mapDim('EI', letters[0], 'E', disputed.includes('EI') ? 'Slight' : 'Moderate'),
      SN: mapDim('SN', letters[1], 'S', disputed.includes('SN') ? 'Slight' : 'Clear'),
      TF: mapDim('TF', letters[2], 'T', disputed.includes('TF') ? 'Slight' : 'Moderate'),
      JP: mapDim('JP', letters[3], 'J', disputed.includes('JP') ? 'Slight' : 'Moderate'),
    },
    disputed,
    contextNotes,
    softLetters: letters,
  };
}

const STATEMENT_BY_ID = new Map(GUIDE_STANCE_BANK.map((s) => [s.statementId, s.statement]));

function buildStances(studentId: string, specs: StanceSpec[]): StudentStance[] {
  return specs.map((sp) => ({
    statementId: sp.id,
    statement: STATEMENT_BY_ID.get(sp.id) ?? sp.id,
    position: sp.position,
    reasoning: sp.reasoning,
    visibility: sp.visibility ?? 'quotable',
    // deterministic key stability
    ...(studentId ? {} : {}),
  }));
}

function buildInsights(studentId: string, specs: InsightSpec[]): StudentInsight[] {
  return specs.map((sp, i) => ({
    id: `${studentId}-ins-${i}`,
    theme: sp.theme,
    interpretation: sp.interpretation,
    quote: sp.quote,
    userConfirmed: sp.confirmed ?? i === 0,
    visibility: sp.visibility,
  }));
}

const PERSONA_SUPPLEMENTS: Record<string, RichStudentSupplement> = {
  ...SUPPLEMENTS_PART_1,
  ...SUPPLEMENTS_PART_2,
  ...SUPPLEMENTS_PART_3,
  ...SUPPLEMENTS_PART_4,
  ...SUPPLEMENTS_PART_5,
};

function makeFallbackSupplement(student: StudentProfile): RichStudentSupplement {
  return {
    insights: [
      {
        theme: 'Values',
        interpretation: student.values[0] || 'Values honest attention and mutual respect.',
        quote: student.values[0] || student.lifeStory,
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Personal rhythm under academic strain.',
        quote: student.copingStyle || 'Manages pressure calmly in steady personal routines.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Preferred rhythm for substantive check-ins.',
        quote: student.communicationStyle || 'Direct unhurried exchanges over noisy threads.',
        visibility: 'quotable',
      },
      {
        theme: 'Disagreement',
        interpretation: 'Approach to handling friction or differing views.',
        quote: student.conflictStyle || 'Focuses on clarity and mutual respect during disagreements.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: student.goals[0] || 'Growing through focused campus collaboration.',
        quote: student.goals[0] || student.lifeStory,
        visibility: 'matching_only',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: /debate|direct/i.test(student.conflictStyle) ? 'agree' : 'mixed',
        reasoning:
          'Honesty sustains real understanding as long as curiosity and respect anchor how truth lands.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: student.mbti[3] === 'J' ? 'agree' : 'mixed',
        reasoning:
          'Clear commitments respect everyone’s week while thoughtful flexibility leaves space for better ideas.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: /soft|gentle|listen/i.test(student.conflictStyle) ? 'mixed' : 'agree',
        reasoning:
          'Disagreement deepens trust when both people stay curious rather than turning defensive.',
        visibility: 'quotable',
      },
      {
        id: 'st-difference',
        position: 'agree',
        reasoning:
          'Different instincts across planning or expression balance blind spots cleanly.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: [student.lifeStory],
  };
}

export function hydrateStudentWithAssessmentDepth(student: StudentProfile): StudentProfile {
  // Keep Sam authentically sparse as baseline low-evidence demonstration persona!
  if (student.id === 'sam') {
    return {
      ...student,
      mbtiProfile: makeMbtiProfile(student.mbti, [], []),
      insights: [],
      stances: [],
      depth: 0,
      guideHighlights: ['Sam has only completed the 4 rough-sketch axes so far — ready for the Guide!'],
    };
  }

  const sup = PERSONA_SUPPLEMENTS[student.id] ?? makeFallbackSupplement(student);
  const insights = buildInsights(student.id, sup.insights);
  const stances = buildStances(student.id, sup.stances);

  return {
    ...student,
    mbtiProfile: makeMbtiProfile(student.mbti, sup.disputed ?? [], sup.contextNotes ?? []),
    insights,
    stances,
    depth: insights.length + stances.length + 2,
    guideHighlights: sup.guideHighlights,
  };
}
