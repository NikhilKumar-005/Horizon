import { DEMO_UNIVERSITY_NAME, findStudentById } from '@/data/demoStudents';
import type {
  DiscoveryEvaluationResult,
  InsightTheme,
  InsightVisibility,
  LookingForMode,
  MbtiAssessmentProfile,
  MbtiDimension,
  StudentInsight,
  StudentProfile,
  StudentStance,
} from '@/types/horizon';

export interface DemoChatMessage {
  id: string;
  sender: 'user' | 'persona';
  text: string;
  timestamp: string;
  source?: 'llm' | 'scripted';
}

export interface MbtiAnswerRecord {
  questionId: string;
  dimension: MbtiDimension;
  direction: 1 | -1; // +1 favors right pole (I/N/F/P), -1 favors left pole (E/S/T/J)
  choiceIndex: number; // 0..4 (-2..+2), ignored if isDepends=true
  isDepends: boolean;
  dependsNote?: string;
}

export interface GuideMessage {
  id: string;
  sender: 'guide' | 'user' | 'stance';
  text: string;
  topic?: string;
  timestamp: string;
  stanceCard?: {
    statementId: string;
    statement: string;
    answered?: boolean;
  };
}

export interface CrossCheckPrompt {
  dimension: MbtiDimension;
  testPole: string;
  storySignal: string;
}

export interface AssessmentState {
  currentAct: 1 | 2 | 3;
  dirtyInProgress: boolean;
  identityDraft: {
    displayName: string;
    program: string;
    year: string;
  };
  mbti: {
    mode: 'quick' | 'full';
    answers: Record<string, MbtiAnswerRecord>;
    disputedDimensions: MbtiDimension[];
    completed: boolean;
    result: MbtiAssessmentProfile | null;
  };
  guide: {
    messages: GuideMessage[];
    coveredTopics: string[];
    insights: StudentInsight[];
    stances: StudentStance[];
    exchangeCount: number;
    crisisTriggered: boolean;
    pendingCrossCheck: CrossCheckPrompt | null;
  };
}

export type ProfileOverrides = Partial<
  Pick<
    StudentProfile,
    | 'copingStyle'
    | 'communicationStyle'
    | 'conflictStyle'
    | 'goals'
    | 'interests'
    | 'values'
    | 'strengths'
    | 'growthAreas'
    | 'lookingFor'
    | 'availabilityWindows'
    | 'answeredCount'
    | 'mbtiProfile'
    | 'insights'
    | 'stances'
    | 'depth'
  >
>;

export interface AssessmentSliceActions {
  setAssessmentAct: (act: 1 | 2 | 3) => void;
  setIdentityDraft: (draft: Partial<AssessmentState['identityDraft']>) => void;
  setMbtiMode: (mode: 'quick' | 'full') => void;
  recordMbtiAnswer: (record: MbtiAnswerRecord) => void;
  toggleMbtiDispute: (dim: MbtiDimension) => void;
  completeMbtiAct: (result: MbtiAssessmentProfile) => void;
  appendGuideMessage: (msg: GuideMessage) => void;
  addCoveredTopic: (topic: string) => void;
  upsertInsight: (insight: StudentInsight) => void;
  updateInsight: (
    id: string,
    patch: Partial<
      Pick<
        StudentInsight,
        | 'interpretation'
        | 'theme'
        | 'userConfirmed'
        | 'visibility'
        | 'edited'
        | 'ruleId'
        | 'signalDimension'
      >
    >
  ) => void;
  removeInsight: (id: string) => void;
  upsertStance: (stance: StudentStance) => void;
  markStanceMessageAnswered: (statementId: string) => void;
  removeStance: (statementId: string) => void;
  setStanceVisibility: (statementId: string, visibility: InsightVisibility) => void;
  incrementGuideExchange: () => void;
  setGuideCrisisTriggered: (flag: boolean) => void;
  setPendingCrossCheck: (crossCheck: CrossCheckPrompt | null) => void;
  clearGuideSession: () => void;
  clearAssessmentDirty: () => void;
  resetAssessment: () => void;
}

export interface RuleFeedbackStat {
  ruleId: string;
  dimension: string;
  confirmed: number;
  rejected: number;
}

export interface DemoState extends AssessmentSliceActions {
  activeUserId: string | null;
  customProfile: StudentProfile | null;
  profileOverrides: ProfileOverrides;
  selectedMode: LookingForMode | 'all';
  discoveriesUsed: number;
  discoveredResult: DiscoveryEvaluationResult | null;
  whatIfBannerDiff: string | null;
  savedChats: Record<string, DemoChatMessage[]>;
  judgeMode: boolean; // Backing state for "Tour mode" UI switch
  introSeen: boolean;
  inspectingStudentId: string | null;
  tourDismissed: boolean;
  tourStep: number;
  lastActiveAt: number;
  assessment: AssessmentState;
  ruleFeedback: Record<string, RuleFeedbackStat>;
  activeWhatIfPresetKey: string | null;

  selectPersona: (id: string) => void;
  setCustomProfileAndEnter: (profile: StudentProfile) => void;
  setSelectedMode: (mode: LookingForMode | 'all') => void;
  updateProfileOverrides: (
    overrides: ProfileOverrides,
    diffMessage?: string | null,
    presetKey?: string | null
  ) => void;
  setDiscoveredResultFromApi: (result: DiscoveryEvaluationResult) => void;
  applyApiDiscoveryResult: (result: DiscoveryEvaluationResult, spendSun: boolean) => void;
  recordRuleFeedback: (ruleId: string, dimension: string, accepted: boolean) => void;
  resetOverridesToOriginal: () => void;
  resetDiscoveriesOnly: () => void;
  resetDemoAll: () => void;
  appendChatMessage: (candidateId: string, msg: DemoChatMessage) => void;
  toggleJudgeMode: (next?: boolean) => void;
  markIntroSeen: (seen?: boolean) => void;
  setInspectingStudentId: (id: string | null) => void;
  setTourStep: (step: number) => void;
  dismissTour: () => void;
  touchActivity: () => void;
}

export function createInitialAssessmentState(): AssessmentState {
  return {
    currentAct: 1,
    dirtyInProgress: false,
    identityDraft: {
      displayName: 'Maya',
      program: 'Cognitive Science & Computer Systems',
      year: '3rd year',
    },
    mbti: {
      mode: 'quick',
      answers: {},
      disputedDimensions: [],
      completed: false,
      result: null,
    },
    guide: {
      messages: [],
      coveredTopics: [],
      insights: [],
      stances: [],
      exchangeCount: 0,
      crisisTriggered: false,
      pendingCrossCheck: null,
    },
  };
}

export function resolveEffectiveAnchor(state: {
  activeUserId: string | null;
  customProfile: StudentProfile | null;
  profileOverrides: ProfileOverrides;
}): StudentProfile | null {
  if (!state.activeUserId) return null;

  const base =
    state.activeUserId === 'custom' && state.customProfile
      ? state.customProfile
      : findStudentById(state.activeUserId) ?? null;

  if (!base) return null;

  return {
    ...base,
    ...state.profileOverrides,
    university: DEMO_UNIVERSITY_NAME,
  };
}

export const ALL_INSIGHT_THEMES: InsightTheme[] = [
  'Values',
  'Communication',
  'Under stress',
  'Disagreement',
  'Goals',
  'Growth',
  'What I want from connections',
];
