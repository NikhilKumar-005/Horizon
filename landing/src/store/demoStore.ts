import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEMO_STUDENTS, DEMO_UNIVERSITY_NAME, findStudentById } from '../data/demoStudents';
import { assessAnchorConfidence } from '../engine/confidence';
import { evaluateDiscoveryMatches } from '../engine/ranker';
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
} from '../engine/types';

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

function createInitialAssessmentState(): AssessmentState {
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

interface DemoState {
  activeUserId: string | null;
  customProfile: StudentProfile | null;
  profileOverrides: ProfileOverrides;
  selectedMode: LookingForMode | 'all';
  discoveriesUsed: number;
  discoveredResult: DiscoveryEvaluationResult | null;
  whatIfBannerDiff: string | null;
  savedChats: Record<string, DemoChatMessage[]>;
  judgeMode: boolean;
  inspectingStudentId: string | null;
  tourDismissed: boolean;
  tourStep: number;
  lastActiveAt: number;
  assessment: AssessmentState;

  // Existing session & discovery actions
  selectPersona: (id: string) => void;
  setCustomProfileAndEnter: (profile: StudentProfile) => void;
  setSelectedMode: (mode: LookingForMode | 'all') => void;
  runDiscoverySession: (mode?: LookingForMode | 'all') => DiscoveryEvaluationResult | null;
  enrichSamInSession: (extra: ProfileOverrides) => DiscoveryEvaluationResult | null;
  updateProfileOverrides: (overrides: ProfileOverrides, diffMessage?: string | null) => void;
  resetOverridesToOriginal: () => void;
  resetDiscoveriesOnly: () => void;
  resetDemoAll: () => void;
  appendChatMessage: (candidateId: string, msg: DemoChatMessage) => void;
  toggleJudgeMode: (next?: boolean) => void;
  setInspectingStudentId: (id: string | null) => void;
  setTourStep: (step: number) => void;
  dismissTour: () => void;
  touchActivity: () => void;

  // Assessment (3-Act) actions
  setAssessmentAct: (act: 1 | 2 | 3) => void;
  setIdentityDraft: (draft: Partial<AssessmentState['identityDraft']>) => void;
  setMbtiMode: (mode: 'quick' | 'full') => void;
  recordMbtiAnswer: (record: MbtiAnswerRecord) => void;
  toggleMbtiDispute: (dim: MbtiDimension) => void;
  completeMbtiAct: (result: MbtiAssessmentProfile) => void;
  appendGuideMessage: (msg: GuideMessage) => void;
  addCoveredTopic: (topic: string) => void;
  upsertInsight: (insight: StudentInsight) => void;
  updateInsight: (id: string, patch: Partial<Pick<StudentInsight, 'interpretation' | 'theme' | 'userConfirmed' | 'visibility' | 'edited'>>) => void;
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

export const useDemoStore = create<DemoState>()(
  persist(
    (set, get) => ({
      activeUserId: null,
      customProfile: null,
      profileOverrides: {},
      selectedMode: 'all',
      discoveriesUsed: 0,
      discoveredResult: null,
      whatIfBannerDiff: null,
      savedChats: {},
      judgeMode: false,
      inspectingStudentId: null,
      tourDismissed: false,
      tourStep: 0,
      lastActiveAt: Date.now(),
      assessment: createInitialAssessmentState(),

      selectPersona: (id: string) => {
        set({
          activeUserId: id || null,
          profileOverrides: {},
          selectedMode: 'all',
          discoveriesUsed: 0,
          discoveredResult: null,
          whatIfBannerDiff: null,
          savedChats: {},
          inspectingStudentId: null,
          assessment: createInitialAssessmentState(),
          lastActiveAt: Date.now(),
        });
      },

      setCustomProfileAndEnter: (profile: StudentProfile) => {
        set((state) => ({
          activeUserId: profile.id,
          customProfile: profile,
          profileOverrides: {},
          selectedMode: 'all',
          discoveriesUsed: 0,
          discoveredResult: null,
          whatIfBannerDiff: null,
          savedChats: {},
          assessment: {
            ...state.assessment,
            dirtyInProgress: false,
          },
          lastActiveAt: Date.now(),
        }));
      },

      setSelectedMode: (mode: LookingForMode | 'all') => {
        set({ selectedMode: mode, lastActiveAt: Date.now() });
      },

      runDiscoverySession: (modeArg) => {
        const state = get();
        const mode = modeArg ?? state.selectedMode;
        const anchor = resolveEffectiveAnchor(state);
        if (!anchor) return null;

        if (state.discoveriesUsed >= 2) {
          return state.discoveredResult;
        }

        const pool = DEMO_STUDENTS.filter((s) => s.id !== anchor.id);
        const result = evaluateDiscoveryMatches(anchor, pool, mode);

        if (result.insufficientEvidence) {
          set({
            selectedMode: mode,
            discoveredResult: result,
            lastActiveAt: Date.now(),
          });
          return result;
        }

        set({
          selectedMode: mode,
          discoveriesUsed: Math.min(2, state.discoveriesUsed + 1),
          discoveredResult: result,
          lastActiveAt: Date.now(),
        });
        return result;
      },

      enrichSamInSession: (extra: ProfileOverrides) => {
        const state = get();
        const mergedOverrides: ProfileOverrides = {
          ...state.profileOverrides,
          ...extra,
        };
        set({ profileOverrides: mergedOverrides, lastActiveAt: Date.now() });

        const updatedAnchor = resolveEffectiveAnchor({
          ...state,
          profileOverrides: mergedOverrides,
        });
        if (!updatedAnchor) return null;

        const pool = DEMO_STUDENTS.filter((s) => s.id !== updatedAnchor.id);
        const result = evaluateDiscoveryMatches(updatedAnchor, pool, state.selectedMode);
        const nextUsed =
          !result.insufficientEvidence && state.discoveriesUsed === 0
            ? 1
            : state.discoveriesUsed;

        set({
          discoveredResult: result,
          discoveriesUsed: nextUsed,
          lastActiveAt: Date.now(),
        });
        return result;
      },

      updateProfileOverrides: (overrides, diffMessage = null) => {
        set((state) => ({
          profileOverrides: { ...state.profileOverrides, ...overrides },
          whatIfBannerDiff: diffMessage,
          lastActiveAt: Date.now(),
        }));
      },

      resetOverridesToOriginal: () => {
        set({
          profileOverrides: {},
          whatIfBannerDiff: null,
          lastActiveAt: Date.now(),
        });
      },

      resetDiscoveriesOnly: () => {
        const state = get();
        set({
          discoveriesUsed: 0,
          discoveredResult: null,
          whatIfBannerDiff: null,
          lastActiveAt: Date.now(),
        });
        const anchor = resolveEffectiveAnchor(state);
        if (anchor) {
          const conf = assessAnchorConfidence(anchor);
          if (!conf.insufficientEvidence) {
            const pool = DEMO_STUDENTS.filter((s) => s.id !== anchor.id);
            const fresh = evaluateDiscoveryMatches(anchor, pool, state.selectedMode);
            set({
              discoveredResult: fresh,
              discoveriesUsed: 1,
              lastActiveAt: Date.now(),
            });
          }
        }
      },

      resetDemoAll: () => {
        set({
          activeUserId: null,
          customProfile: null,
          profileOverrides: {},
          selectedMode: 'all',
          discoveriesUsed: 0,
          discoveredResult: null,
          whatIfBannerDiff: null,
          savedChats: {},
          judgeMode: false,
          inspectingStudentId: null,
          tourDismissed: false,
          tourStep: 0,
          assessment: createInitialAssessmentState(),
          lastActiveAt: Date.now(),
        });
        if (typeof window !== 'undefined') {
          try {
            window.sessionStorage.removeItem('horizon-demo-session-v1');
          } catch {
            // ignore storage errors
          }
        }
      },

      appendChatMessage: (candidateId, msg) => {
        set((state) => ({
          savedChats: {
            ...state.savedChats,
            [candidateId]: [...(state.savedChats[candidateId] ?? []), msg],
          },
          lastActiveAt: Date.now(),
        }));
      },

      toggleJudgeMode: (next) => {
        set((state) => ({
          judgeMode: typeof next === 'boolean' ? next : !state.judgeMode,
          lastActiveAt: Date.now(),
        }));
      },

      setInspectingStudentId: (id) => set({ inspectingStudentId: id, lastActiveAt: Date.now() }),
      setTourStep: (step) => set({ tourStep: step, lastActiveAt: Date.now() }),
      dismissTour: () => set({ tourDismissed: true, lastActiveAt: Date.now() }),
      touchActivity: () => set({ lastActiveAt: Date.now() }),

      // Assessment Act actions
      setAssessmentAct: (act) =>
        set((state) => ({
          assessment: { ...state.assessment, currentAct: act },
          lastActiveAt: Date.now(),
        })),

      setIdentityDraft: (draft) =>
        set((state) => ({
          assessment: {
            ...state.assessment,
            dirtyInProgress: true,
            identityDraft: { ...state.assessment.identityDraft, ...draft },
          },
          lastActiveAt: Date.now(),
        })),

      setMbtiMode: (mode) =>
        set((state) => ({
          assessment: {
            ...state.assessment,
            mbti: { ...state.assessment.mbti, mode },
          },
          lastActiveAt: Date.now(),
        })),

      recordMbtiAnswer: (record) =>
        set((state) => ({
          assessment: {
            ...state.assessment,
            dirtyInProgress: true,
            mbti: {
              ...state.assessment.mbti,
              answers: {
                ...state.assessment.mbti.answers,
                [record.questionId]: record,
              },
            },
          },
          lastActiveAt: Date.now(),
        })),

      toggleMbtiDispute: (dim) =>
        set((state) => {
          const prev = state.assessment.mbti.disputedDimensions;
          const exists = prev.includes(dim);
          const next = exists ? prev.filter((d) => d !== dim) : [...prev, dim];
          const updatedResult = state.assessment.mbti.result
            ? {
                ...state.assessment.mbti.result,
                disputed: next,
                dims: {
                  ...state.assessment.mbti.result.dims,
                  [dim]: {
                    ...state.assessment.mbti.result.dims[dim],
                    userDisputed: !exists,
                  },
                },
              }
            : null;
          return {
            assessment: {
              ...state.assessment,
              dirtyInProgress: true,
              mbti: {
                ...state.assessment.mbti,
                disputedDimensions: next,
                result: updatedResult,
              },
            },
            lastActiveAt: Date.now(),
          };
        }),

      completeMbtiAct: (result) =>
        set((state) => ({
          assessment: {
            ...state.assessment,
            dirtyInProgress: true,
            mbti: {
              ...state.assessment.mbti,
              completed: true,
              result,
              disputedDimensions: result.disputed,
            },
          },
          lastActiveAt: Date.now(),
        })),

      appendGuideMessage: (msg) =>
        set((state) => ({
          assessment: {
            ...state.assessment,
            dirtyInProgress: true,
            guide: {
              ...state.assessment.guide,
              messages: [...state.assessment.guide.messages, msg],
            },
          },
          lastActiveAt: Date.now(),
        })),

      addCoveredTopic: (topic) =>
        set((state) => {
          if (state.assessment.guide.coveredTopics.includes(topic)) return state;
          return {
            assessment: {
              ...state.assessment,
              guide: {
                ...state.assessment.guide,
                coveredTopics: [...state.assessment.guide.coveredTopics, topic],
              },
            },
            lastActiveAt: Date.now(),
          };
        }),

      upsertInsight: (insight) =>
        set((state) => {
          const existing = state.assessment.guide.insights.findIndex((i) => i.id === insight.id);
          const next = [...state.assessment.guide.insights];
          if (existing >= 0) next[existing] = insight;
          else next.push(insight);
          return {
            assessment: {
              ...state.assessment,
              dirtyInProgress: true,
              guide: { ...state.assessment.guide, insights: next },
            },
            lastActiveAt: Date.now(),
          };
        }),

      updateInsight: (id, patch) =>
        set((state) => ({
          assessment: {
            ...state.assessment,
            dirtyInProgress: true,
            guide: {
              ...state.assessment.guide,
              insights: state.assessment.guide.insights.map((ins) =>
                ins.id === id ? { ...ins, ...patch } : ins
              ),
            },
          },
          lastActiveAt: Date.now(),
        })),

      removeInsight: (id) =>
        set((state) => ({
          assessment: {
            ...state.assessment,
            dirtyInProgress: true,
            guide: {
              ...state.assessment.guide,
              insights: state.assessment.guide.insights.filter((ins) => ins.id !== id),
            },
          },
          lastActiveAt: Date.now(),
        })),

      upsertStance: (stance) =>
        set((state) => {
          const idx = state.assessment.guide.stances.findIndex(
            (s) => s.statementId === stance.statementId
          );
          const next = [...state.assessment.guide.stances];
          if (idx >= 0) next[idx] = stance;
          else next.push(stance);
          return {
            assessment: {
              ...state.assessment,
              dirtyInProgress: true,
              guide: { ...state.assessment.guide, stances: next },
            },
            lastActiveAt: Date.now(),
          };
        }),

      markStanceMessageAnswered: (statementId) =>
        set((state) => ({
          assessment: {
            ...state.assessment,
            guide: {
              ...state.assessment.guide,
              messages: state.assessment.guide.messages.map((m) =>
                m.stanceCard?.statementId === statementId
                  ? { ...m, stanceCard: { ...m.stanceCard, answered: true } }
                  : m
              ),
            },
          },
          lastActiveAt: Date.now(),
        })),

      removeStance: (statementId) =>
        set((state) => ({
          assessment: {
            ...state.assessment,
            dirtyInProgress: true,
            guide: {
              ...state.assessment.guide,
              stances: state.assessment.guide.stances.filter((s) => s.statementId !== statementId),
            },
          },
          lastActiveAt: Date.now(),
        })),

      setStanceVisibility: (statementId, visibility) =>
        set((state) => ({
          assessment: {
            ...state.assessment,
            dirtyInProgress: true,
            guide: {
              ...state.assessment.guide,
              stances: state.assessment.guide.stances.map((s) =>
                s.statementId === statementId ? { ...s, visibility } : s
              ),
            },
          },
          lastActiveAt: Date.now(),
        })),

      incrementGuideExchange: () =>
        set((state) => ({
          assessment: {
            ...state.assessment,
            dirtyInProgress: true,
            guide: {
              ...state.assessment.guide,
              exchangeCount: state.assessment.guide.exchangeCount + 1,
            },
          },
          lastActiveAt: Date.now(),
        })),

      setGuideCrisisTriggered: (flag) =>
        set((state) => ({
          assessment: {
            ...state.assessment,
            guide: {
              ...state.assessment.guide,
              crisisTriggered: flag,
            },
          },
          lastActiveAt: Date.now(),
        })),

      setPendingCrossCheck: (crossCheck) =>
        set((state) => ({
          assessment: {
            ...state.assessment,
            guide: {
              ...state.assessment.guide,
              pendingCrossCheck: crossCheck,
            },
          },
          lastActiveAt: Date.now(),
        })),

      clearGuideSession: () =>
        set((state) => ({
          assessment: {
            ...state.assessment,
            guide: {
              messages: [],
              coveredTopics: [],
              insights: [],
              stances: [],
              exchangeCount: 0,
              crisisTriggered: false,
              pendingCrossCheck: null,
            },
          },
          lastActiveAt: Date.now(),
        })),

      clearAssessmentDirty: () =>
        set((state) => ({
          assessment: { ...state.assessment, dirtyInProgress: false },
        })),

      resetAssessment: () =>
        set({
          assessment: createInitialAssessmentState(),
          lastActiveAt: Date.now(),
        }),
    }),
    {
      name: 'horizon-demo-session-v1',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);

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
