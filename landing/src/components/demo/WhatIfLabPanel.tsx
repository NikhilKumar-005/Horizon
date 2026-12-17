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
  describeWhatIfShift,
  type WhatIfDraftState,
} from '../../engine/whatIfPresets';
import type { LookingForMode, RankedMatchResult, StudentProfile } from '../../engine/types';
import { requestConfirm } from '../../store/confirmStore';
import { useDemoStore, type ProfileOverrides } from '../../store/demoStore';
import { OrbAvatar } from './OrbAvatar';

interface WhatIfLabPanelProps {
  baseAnchor: StudentProfile;
  effectiveAnchor: StudentProfile;
  currentCandidateId: string;
  baselineTop3: RankedMatchResult[];
  liveTop3: RankedMatchResult[];
  evaluateProposed: (overrides: ProfileOverrides) => RankedMatchResult[];
  reducedMotion: boolean;
}

export const WhatIfLabPanel: React.FC<WhatIfLabPanelProps> = ({
  baseAnchor,
  effectiveAnchor,
  currentCandidateId,
  baselineTop3,
  liveTop3,
  evaluateProposed,
  reducedMotion,
}) => {
  const profileOverrides = useDemoStore((s) => s.profileOverrides);
  const whatIfBannerDiff = useDemoStore((s) => s.whatIfBannerDiff);
  const updateProfileOverrides = useDemoStore((s) => s.updateProfileOverrides);
  const resetOverridesToOriginal = useDemoStore((s) => s.resetOverridesToOriginal);

  const [draft, setDraft] = useState<WhatIfDraftState>(() =>
    deriveInitialWhatIfDraft(effectiveAnchor)
  );

  // Sync draft cleanly when user resets or switches persona
  useEffect(() => {
    setDraft(deriveInitialWhatIfDraft(effectiveAnchor));
  }, [effectiveAnchor.id, profileOverrides]);

  const hasOverrides = Object.keys(profileOverrides).length > 0;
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

  const handleApplyWhatIf = async () => {
    const confirmed = await requestConfirm({
      title: 'Run What-If simulation?',
      consequence: "Apply to what-if only. Your saved profile won't change.",
      detail: 'Top-3 candidates will reorder live using these hypothetical answers.',
      confirmLabel: 'Apply What-If',
      cancelLabel: 'Cancel',
      tone: 'teal',
    });
    if (!confirmed) return;

    const overrides = buildWhatIfOverridesFromDraft(baseAnchor, draft);
    const simulatedTop3 = evaluateProposed(overrides);
    const diffLine = describeWhatIfShift(baselineTop3, simulatedTop3, draft);
    updateProfileOverrides(overrides, diffLine);
  };

  const handleReset = () => {
    resetOverridesToOriginal();
    setDraft(deriveInitialWhatIfDraft(baseAnchor));
  };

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

      {/* Control 1: Coping under stress */}
      <fieldset className="space-y-2">
        <legend className="font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#EAB47A]">
          1. How do you handle heavy stress?
        </legend>
        <div className="grid gap-1.5">
          {WHATIF_COPING_OPTIONS.map((opt) => {
            const active = draft.copingId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setDraft((prev) => ({ ...prev, copingId: opt.id }))}
                className={`min-h-[38px] rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                  active
                    ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.14)] text-[#F3EEE6] font-medium'
                    : 'border-[rgba(243,238,230,0.14)] bg-[rgba(7,9,15,0.55)] text-[#C5CDD8] hover:border-[rgba(243,238,230,0.32)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Control 2: Communication cadence */}
      <fieldset className="space-y-2">
        <legend className="font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#EAB47A]">
          2. Preferred communication style
        </legend>
        <div className="grid gap-1.5">
          {WHATIF_COMM_OPTIONS.map((opt) => {
            const active = draft.commId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setDraft((prev) => ({ ...prev, commId: opt.id }))}
                className={`min-h-[38px] rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                  active
                    ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.14)] text-[#F3EEE6] font-medium'
                    : 'border-[rgba(243,238,230,0.14)] bg-[rgba(7,9,15,0.55)] text-[#C5CDD8] hover:border-[rgba(243,238,230,0.32)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Control 3: Main semester goal */}
      <fieldset className="space-y-2">
        <legend className="font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#EAB47A]">
          3. Main goal this year
        </legend>
        <div className="grid gap-1.5">
          {WHATIF_GOAL_OPTIONS.map((opt) => {
            const active = draft.goalId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setDraft((prev) => ({ ...prev, goalId: opt.id }))}
                className={`min-h-[38px] rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                  active
                    ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.14)] text-[#F3EEE6] font-medium'
                    : 'border-[rgba(243,238,230,0.14)] bg-[rgba(7,9,15,0.55)] text-[#C5CDD8] hover:border-[rgba(243,238,230,0.32)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Control 4: Looking for modes */}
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
          disabled={!hasUnappliedChanges}
          onClick={() => void handleApplyWhatIf()}
          className="flex-1 min-h-[42px] whitespace-nowrap rounded-full bg-[#34D1BF] px-5 py-2 text-xs font-semibold text-[#07090F] transition-colors hover:bg-[#6BE5D7] disabled:opacity-45"
        >
          Apply to What-If Lab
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

      {/* Animated live Top-3 order preview */}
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
