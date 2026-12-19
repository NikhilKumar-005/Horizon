import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  WHATIF_COMM_OPTIONS,
  WHATIF_COPING_OPTIONS,
  WHATIF_GOAL_OPTIONS,
  WHATIF_LOOKING_FOR_OPTIONS,
  buildWhatIfOverridesFromDraft,
  deriveInitialWhatIfDraft,
  type WhatIfDraftState,
} from '@/engine/whatIfPresets';
import { ServiceWakingNotice } from '@/components/ui/ServiceWakingNotice';
import { OrbAvatar } from '@/components/ui/OrbAvatar';
import { WhatIfOptionFieldset } from '@/features/demo/WhatIfOptionFieldset';
import {
  isWakingUpError,
  useWhatIfSimulationMutation,
} from '@/features/demo/useDiscoveryQueries';
import { requestConfirm } from '@/lib/confirmStore';
import { useDemoStore } from '@/lib/demoStore';
import type { LookingForMode, RankedMatchResult, StudentProfile } from '@/types/horizon';

interface WhatIfLabPanelProps {
  baseAnchor: StudentProfile;
  effectiveAnchor: StudentProfile;
  currentCandidateId: string;
  baselineTop3: RankedMatchResult[];
  liveTop3: RankedMatchResult[];
  selectedMode: LookingForMode | 'all';
  reducedMotion: boolean;
}

function detectSinglePresetShift(
  baseDraft: WhatIfDraftState,
  nextDraft: WhatIfDraftState
): string | null {
  const sameLooking =
    JSON.stringify([...baseDraft.lookingFor].sort()) ===
    JSON.stringify([...nextDraft.lookingFor].sort());
  if (!sameLooking) return null;

  const copingChanged = nextDraft.copingId !== baseDraft.copingId;
  const commChanged = nextDraft.commId !== baseDraft.commId;
  const goalChanged = nextDraft.goalId !== baseDraft.goalId;

  const changeCount = Number(copingChanged) + Number(commChanged) + Number(goalChanged);
  if (changeCount !== 1) return null;
  if (copingChanged) return nextDraft.copingId;
  if (commChanged) return nextDraft.commId;
  return nextDraft.goalId;
}

export const WhatIfLabPanel: React.FC<WhatIfLabPanelProps> = ({
  baseAnchor,
  effectiveAnchor,
  currentCandidateId,
  baselineTop3,
  liveTop3,
  selectedMode,
  reducedMotion,
}) => {
  const profileOverrides = useDemoStore((s) => s.profileOverrides);
  const whatIfBannerDiff = useDemoStore((s) => s.whatIfBannerDiff);
  const updateProfileOverrides = useDemoStore((s) => s.updateProfileOverrides);
  const setDiscoveredResultFromApi = useDemoStore((s) => s.setDiscoveredResultFromApi);
  const resetOverridesToOriginal = useDemoStore((s) => s.resetOverridesToOriginal);

  const [draft, setDraft] = useState<WhatIfDraftState>(() =>
    deriveInitialWhatIfDraft(effectiveAnchor)
  );
  const whatIfMutation = useWhatIfSimulationMutation();

  useEffect(() => {
    setDraft(deriveInitialWhatIfDraft(effectiveAnchor));
  }, [effectiveAnchor, profileOverrides]);

  const hasOverrides = Object.keys(profileOverrides).length > 0;
  const baseInitial = deriveInitialWhatIfDraft(baseAnchor);
  const activeDraftCurrent = deriveInitialWhatIfDraft(effectiveAnchor);
  const hasUnappliedChanges =
    draft.copingId !== activeDraftCurrent.copingId ||
    draft.commId !== activeDraftCurrent.commId ||
    draft.goalId !== activeDraftCurrent.goalId ||
    JSON.stringify([...draft.lookingFor].sort()) !==
      JSON.stringify([...activeDraftCurrent.lookingFor].sort());

  const toggleLookingFor = (mode: LookingForMode) => {
    setDraft((prev) => {
      const exists = prev.lookingFor.includes(mode);
      if (exists && prev.lookingFor.length === 1) return prev;
      return {
        ...prev,
        lookingFor: exists
          ? prev.lookingFor.filter((m) => m !== mode)
          : [...prev.lookingFor, mode],
      };
    });
  };

  const runSimulation = async () => {
    const overrides = buildWhatIfOverridesFromDraft(baseAnchor, draft);
    const singlePresetKey = detectSinglePresetShift(baseInitial, draft);
    const res = await whatIfMutation.mutateAsync({
      anchor: baseAnchor,
      modifications: {
        copingStyle: overrides.copingStyle ?? null,
        communicationStyle: overrides.communicationStyle ?? null,
        goals: overrides.goals ?? null,
        lookingFor: overrides.lookingFor ?? null,
        clearStressCommInsights: true,
      },
      mode: selectedMode,
      singlePresetKey,
    });

    const leadDiff =
      res.response.diffs.find((d) => d.movement === 'entered_top3') ??
      res.response.diffs.find((d) => d.movement === 'moved_up') ??
      res.response.diffs[0];
    const diffMessage =
      leadDiff?.reason ??
      `Updated Top 3 order using your hypothetical answers (${res.source === 'precomputed' ? 'precomputed snapshot' : 'Python signal engine'}).`;

    updateProfileOverrides(overrides, diffMessage, singlePresetKey);
    setDiscoveredResultFromApi(res.discovery);
  };

  const handleApplyWhatIf = async () => {
    const confirmed = await requestConfirm({
      title: 'Run What-If simulation?',
      consequence: "Apply to what-if only. Your saved profile won't change.",
      detail: 'Top-3 candidates will reorder live using our Python compatibility engine.',
      confirmLabel: 'Apply What-If',
      cancelLabel: 'Cancel',
      tone: 'teal',
    });
    if (!confirmed) return;

    try {
      await runSimulation();
    } catch {
      // Waking state rendered inline below
    }
  };

  const handleReset = () => {
    whatIfMutation.reset();
    resetOverridesToOriginal();
    setDraft(deriveInitialWhatIfDraft(baseAnchor));
  };

  const showWakingNotice = !whatIfMutation.isPending && isWakingUpError(whatIfMutation.error);

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="font-tech text-[0.66rem] uppercase tracking-[0.15em] text-[#34D1BF]">
            What-If Simulation Lab
          </p>
          {hasOverrides && (
            <button
              type="button"
              onClick={handleReset}
              className="font-tech text-[0.62rem] uppercase tracking-[0.1em] text-[#FFAD87] hover:underline"
            >
              Reset to original
            </button>
          )}
        </div>
        <h2 className="font-editorial mt-1 text-2xl text-[#F3EEE6]">
          Test how different answers shift your matches
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#A8B1BE]">
          Adjust how {baseAnchor.displayName} approaches stress, communication, or goals below —
          nothing permanently overwrites your profile.
        </p>
      </div>

      {whatIfBannerDiff && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-[rgba(52,209,191,0.4)] bg-[rgba(52,209,191,0.1)] p-3.5 text-xs leading-relaxed text-[#E3E7EE]"
        >
          <span className="font-tech block text-[0.6rem] uppercase tracking-[0.12em] text-[#6BE5D7] mb-1">
            Live What-If Shift
          </span>
          {whatIfBannerDiff}
        </div>
      )}

      {showWakingNotice && (
        <ServiceWakingNotice
          compact
          body="Custom multi-answer simulations call the live Python service, which is still waking up. Try any single-choice preset below offline or retry the live request."
          onRetry={() => void runSimulation().catch(() => {})}
          retrying={whatIfMutation.isPending}
        />
      )}

      <WhatIfOptionFieldset
        legend="1. How do you handle heavy stress?"
        options={WHATIF_COPING_OPTIONS}
        selectedId={draft.copingId}
        onSelect={(copingId) => setDraft((prev) => ({ ...prev, copingId }))}
      />

      <WhatIfOptionFieldset
        legend="2. Preferred communication style"
        options={WHATIF_COMM_OPTIONS}
        selectedId={draft.commId}
        onSelect={(commId) => setDraft((prev) => ({ ...prev, commId }))}
      />

      <WhatIfOptionFieldset
        legend="3. Main goal this year"
        options={WHATIF_GOAL_OPTIONS}
        selectedId={draft.goalId}
        onSelect={(goalId) => setDraft((prev) => ({ ...prev, goalId }))}
      />

      <fieldset className="space-y-2">
        <legend className="font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#EAB47A]">
          4. Looking for in connections
        </legend>
        <div className="flex flex-wrap gap-1.5">
          {WHATIF_LOOKING_FOR_OPTIONS.map((opt) => {
            const active = draft.lookingFor.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleLookingFor(opt.id)}
                className={`min-h-[34px] rounded-full border px-3 py-1 text-xs transition-colors ${
                  active
                    ? 'border-[#EB6B3A] bg-[rgba(235,107,58,0.18)] text-[#F3EEE6]'
                    : 'border-[rgba(243,238,230,0.14)] text-[#A8B1BE] hover:text-[#F3EEE6]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <button
          type="button"
          disabled={!hasUnappliedChanges || whatIfMutation.isPending}
          onClick={() => void handleApplyWhatIf()}
          className="flex-1 min-h-[42px] whitespace-nowrap rounded-full bg-[#34D1BF] px-5 py-2 text-xs font-semibold text-[#07090F] transition-colors hover:bg-[#6BE5D7] disabled:opacity-45"
        >
          {whatIfMutation.isPending ? 'Re-evaluating…' : 'Apply to What-If Lab'}
        </button>
        {hasOverrides && (
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[42px] whitespace-nowrap rounded-full border border-[rgba(243,238,230,0.22)] px-4 py-2 text-xs text-[#C5CDD8] hover:text-[#F3EEE6]"
          >
            Reset
          </button>
        )}
      </div>

      <div className="border-t border-[rgba(243,238,230,0.1)] pt-4 space-y-2.5">
        <p className="font-tech text-[0.64rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
          Live Top-3 Order ({hasOverrides ? 'Simulated' : 'Original'})
        </p>
        <div className="space-y-2">
          {liveTop3.map((item, idx) => {
            const oldIdx = baselineTop3.findIndex((b) => b.candidate.id === item.candidate.id);
            const movedUp = hasOverrides && (oldIdx === -1 || idx < oldIdx);
            const isCurrent = item.candidate.id === currentCandidateId;

            return (
              <motion.div
                key={item.candidate.id}
                layout={!reducedMotion}
                transition={{ duration: reducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  to={`/demo/match/${item.candidate.id}`}
                  className={`flex items-center justify-between gap-2.5 rounded-2xl border p-3 no-underline transition-colors ${
                    isCurrent
                      ? 'border-[rgba(52,209,191,0.5)] bg-[rgba(52,209,191,0.1)]'
                      : 'border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.62)] hover:border-[rgba(235,107,58,0.4)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <OrbAvatar signature={item.candidate.orbSignature} size={32} />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#F3EEE6] truncate">
                        {item.candidate.displayName}
                      </p>
                      <p className="font-tech text-[0.6rem] text-[#A8B1BE] truncate">
                        {item.card.headline}
                      </p>
                    </div>
                  </div>
                  {movedUp ? (
                    <span className="shrink-0 rounded-full border border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.16)] px-2 py-0.5 font-tech text-[0.58rem] uppercase tracking-[0.08em] text-[#6BE5D7]">
                      Moved up
                    </span>
                  ) : isCurrent ? (
                    <span className="shrink-0 font-tech text-[0.58rem] uppercase tracking-[0.08em] text-[#34D1BF]">
                      Viewing
                    </span>
                  ) : null}
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
