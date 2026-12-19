import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEMO_STUDENTS } from '@/data/demoStudents';
import { assessAnchorConfidence } from '@/engine/confidence';
import { evaluateDiscoveryMatches } from '@/engine/ranker';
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

      ...createAssessmentSlice(set),
    }),
    {
      name: 'horizon-demo-session-v1',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
