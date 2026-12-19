import type { StateCreator } from 'zustand';
import {
  createInitialAssessmentState,
  type AssessmentSliceActions,
  type DemoState,
} from '@/lib/demoStoreTypes';

export function createAssessmentSlice(
  set: Parameters<StateCreator<DemoState>>[0]
): AssessmentSliceActions {
  return {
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
  };
}
