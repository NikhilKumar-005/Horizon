import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createAssessmentSlice } from '@/lib/assessmentStoreSlice';
import {
  ALL_INSIGHT_THEMES,
  createInitialAssessmentState,
  resolveEffectiveAnchor,
  type AssessmentState,
  type CrossCheckPrompt,
  type DemoChatMessage,
  type DemoState,
  type GuideMessage,
  type MbtiAnswerRecord,
  type ProfileOverrides,
} from '@/lib/demoStoreTypes';
import type { LookingForMode, StudentProfile } from '@/types/horizon';

export {
  ALL_INSIGHT_THEMES,
  resolveEffectiveAnchor,
  type AssessmentState,
  type CrossCheckPrompt,
  type DemoChatMessage,
  type GuideMessage,
  type MbtiAnswerRecord,
  type ProfileOverrides,
};

export const useDemoStore = create<DemoState>()(
  persist(
    (set) => ({
      activeUserId: null,
      customProfile: null,
      profileOverrides: {},
      selectedMode: 'all',
      discoveriesUsed: 0,
      discoveredResult: null,
      whatIfBannerDiff: null,
      savedChats: {},
      judgeMode: false,
      introSeen: false,
      inspectingStudentId: null,
      tourDismissed: false,
      tourStep: 0,
      lastActiveAt: Date.now(),
      assessment: createInitialAssessmentState(),
      ruleFeedback: {},
      activeWhatIfPresetKey: null,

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
          ruleFeedback: {},
          activeWhatIfPresetKey: null,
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

      updateProfileOverrides: (overrides, diffMessage = null, presetKey = null) => {
        set((state) => ({
          profileOverrides: { ...state.profileOverrides, ...overrides },
          whatIfBannerDiff: diffMessage,
          activeWhatIfPresetKey: presetKey,
          lastActiveAt: Date.now(),
        }));
      },

      setDiscoveredResultFromApi: (result) => {
        set({
          discoveredResult: result,
          lastActiveAt: Date.now(),
        });
      },

      applyApiDiscoveryResult: (result, spendSun) => {
        set((state) => {
          const shouldSpend = spendSun && !result.insufficientEvidence && state.discoveriesUsed < 2;
          return {
            discoveredResult: result,
            discoveriesUsed: shouldSpend ? Math.min(2, state.discoveriesUsed + 1) : state.discoveriesUsed,
            lastActiveAt: Date.now(),
          };
        });
      },

      recordRuleFeedback: (ruleId, dimension, accepted) => {
        set((state) => {
          const prev = state.ruleFeedback[ruleId] ?? {
            ruleId,
            dimension,
            confirmed: 0,
            rejected: 0,
          };
          return {
            ruleFeedback: {
              ...state.ruleFeedback,
              [ruleId]: {
                ...prev,
                confirmed: prev.confirmed + (accepted ? 1 : 0),
                rejected: prev.rejected + (accepted ? 0 : 1),
              },
            },
            lastActiveAt: Date.now(),
          };
        });
      },

      resetOverridesToOriginal: () => {
        set({
          profileOverrides: {},
          whatIfBannerDiff: null,
          activeWhatIfPresetKey: null,
          lastActiveAt: Date.now(),
        });
      },

      resetDiscoveriesOnly: () => {
        set({
          discoveriesUsed: 0,
          discoveredResult: null,
          whatIfBannerDiff: null,
          activeWhatIfPresetKey: null,
          lastActiveAt: Date.now(),
        });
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
          introSeen: false,
          inspectingStudentId: null,
          tourDismissed: false,
          tourStep: 0,
          assessment: createInitialAssessmentState(),
          ruleFeedback: {},
          activeWhatIfPresetKey: null,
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

      markIntroSeen: (seen = true) => set({ introSeen: seen, lastActiveAt: Date.now() }),

      setInspectingStudentId: (id) => set({ inspectingStudentId: id, lastActiveAt: Date.now() }),
      setTourStep: (step) => set({ tourStep: step, lastActiveAt: Date.now() }),
      dismissTour: () => set({ tourDismissed: true, lastActiveAt: Date.now() }),
      touchActivity: () => set({ lastActiveAt: Date.now() }),

      ...createAssessmentSlice(set),
    }),
    {
      name: 'horizon-demo-session-v1',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
