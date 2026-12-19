import { DEMO_UNIVERSITY_NAME } from '../data/demoStudents';
import type { AssessmentState } from '../lib/demoStore';
import type {
  LookingForMode,
  StudentInsight,
  StudentProfile,
  StudentStance,
} from '../types/horizon';

export interface DepthTierSummary {
  tier: 'Emerging' | 'Solid' | 'Strong';
  explanation: string;
  insightCount: number;
  stanceCount: number;
  confirmedCount: number;
}

export function computeAssessmentDepthTier(
  insights: StudentInsight[],
  stances: StudentStance[],
  exchangeCount: number
): DepthTierSummary {
  const confirmedCount = insights.filter((i) => i.userConfirmed).length;
  const richInsightCount = insights.filter((i) => i.quote.trim().length >= 35).length;
  const weightedDepth =
    insights.length +
    richInsightCount * 0.35 +
    stances.length * 1.35 +
    confirmedCount * 0.4 +
    Math.min(4, exchangeCount * 0.35);

  if (weightedDepth >= 9.5 && insights.length >= 4 && stances.length >= 2) {
    return {
      tier: 'Strong',
      explanation:
        'Rich evidence — you grounded multiple themes in specific stories and explained the reasoning behind your stances.',
      insightCount: insights.length,
      stanceCount: stances.length,
      confirmedCount,
    };
  }

  if (weightedDepth >= 4.5 && insights.length + stances.length >= 3) {
    return {
      tier: 'Solid',
      explanation:
        'Solid evidence — enough real texture to explain matches honestly; adding a few more stories sharpens nuances further.',
      insightCount: insights.length,
      stanceCount: stances.length,
      confirmedCount,
    };
  }

  return {
    tier: 'Emerging',
    explanation:
      'Emerging evidence — you can keep talking with the Guide to deepen any theme before matching.',
    insightCount: insights.length,
    stanceCount: stances.length,
    confirmedCount,
  };
}

function findInsightByTheme(insights: StudentInsight[], theme: StudentInsight['theme']): StudentInsight[] {
  return insights.filter((i) => i.theme === theme);
}

export function buildProfileFromAssessment(
  assessment: AssessmentState,
  opts?: {
    lookingFor?: LookingForMode[];
    availabilityWindows?: string[];
  }
): StudentProfile {
  const { identityDraft, mbti, guide } = assessment;
  const { insights, stances, exchangeCount } = guide;

  const cleanName = identityDraft.displayName.trim() || 'Maya';
  const emailSlug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '.') || 'student';

  const valuesList = findInsightByTheme(insights, 'Values').map((i) => i.interpretation);
  const stressNotes = findInsightByTheme(insights, 'Under stress');
  const commsNotes = findInsightByTheme(insights, 'Communication');
  const conflictNotes = findInsightByTheme(insights, 'Disagreement');
  const growthNotes = findInsightByTheme(insights, 'Growth');
  const goalNotes = findInsightByTheme(insights, 'Goals');
  const connectNotes = findInsightByTheme(insights, 'What I want from connections');

  const depthSummary = computeAssessmentDepthTier(insights, stances, exchangeCount);
  const softLetters = mbti.result?.softLetters ?? 'XXXX';

  const mbtiLeftOrRight = mbti.result?.dims;
  const eiPositive = (mbtiLeftOrRight?.EI?.lean ?? 0) < 0;
  const jpFluid = (mbtiLeftOrRight?.JP?.lean ?? 0) > 0;
  const tfFeeling = (mbtiLeftOrRight?.TF?.lean ?? 0) > 0;

  return {
    id: 'custom',
    displayName: cleanName,
    email: `${emailSlug}@demo.horizon.edu`,
    university: DEMO_UNIVERSITY_NAME,
    program: identityDraft.program.trim() || 'Interdisciplinary Studies',
    year: identityDraft.year || '3rd year',
    mbti: softLetters,
    mbtiProfile: mbti.result ?? undefined,
    insights: [...insights],
    stances: [...stances],
    depth: Math.max(insights.length + stances.length, exchangeCount),
    interests: [
      ...(connectNotes.length > 0 ? [connectNotes[0].interpretation] : []),
      ...(growthNotes.length > 0 ? [growthNotes[0].interpretation] : []),
      ...(valuesList.length === 0 ? ['Thoughtful campus inquiry & cross-disciplinary exchange'] : []),
    ].slice(0, 4),
    goals:
      goalNotes.length > 0
        ? goalNotes.map((g) => g.interpretation)
        : ['Build grounded academic and peer connections beyond surface small talk'],
    values:
      valuesList.length > 0
        ? valuesList
        : ['Intellectual honesty and attentive listening'],
    communicationStyle:
      commsNotes[0]?.quote ||
      commsNotes[0]?.interpretation ||
      'Values unhurried, direct conversation focused on genuine understanding.',
    copingStyle:
      stressNotes[0]?.quote ||
      stressNotes[0]?.interpretation ||
      'Takes quiet space when pressure mounts before reconnecting honestly.',
    conflictStyle:
      conflictNotes[0]?.quote ||
      conflictNotes[0]?.interpretation ||
      'Prefers clear, respectful conversation aimed at mutual repair.',
    strengths:
      depthSummary.confirmedCount > 0
        ? ['Self-aware reflection', 'Candid dialogue without status games']
        : ['Reflective listening', 'Thoughtful commitment'],
    growthAreas: growthNotes[0]
      ? [growthNotes[0].interpretation]
      : ['Balancing solo reflection with early outreach'],
    lookingFor:
      opts?.lookingFor && opts.lookingFor.length > 0
        ? opts.lookingFor
        : ['friend', 'conversation', 'project'],
    lifeStory:
      insights[0]?.quote ??
      `${cleanName} completed the three-act HORIZON reflection at ${DEMO_UNIVERSITY_NAME}.`,
    answeredCount: Math.max(4, insights.length * 2 + stances.length * 2),
    availabilityWindows:
      opts?.availabilityWindows && opts.availabilityWindows.length > 0
        ? opts.availabilityWindows
        : ['weekday evenings', 'sunday afternoons'],
    orbSignature: {
      warmHex: eiPositive ? '#FF8552' : '#E58A66',
      coolHex: tfFeeling ? '#34D1BF' : '#58B5AB',
      facetedness: jpFluid ? 0.34 : 0.72,
      energy: eiPositive ? 0.72 : 0.44,
    },
  };
}
