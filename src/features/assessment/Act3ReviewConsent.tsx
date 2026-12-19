import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  buildProfileFromAssessment,
  computeAssessmentDepthTier,
} from '@/engine/profileBuilder';
import type {
  LookingForMode,
  StudentInsight,
  StudentStance,
} from '@/types/horizon';
import { requestConfirm } from '@/lib/confirmStore';
import { useDemoStore } from '@/lib/demoStore';
import { ConsentInsightCard } from '@/features/assessment/ConsentInsightCard';
import { ConsentIntentPicker } from '@/features/assessment/ConsentIntentPicker';
import { ConsentMbtiRecap } from '@/features/assessment/ConsentMbtiRecap';
import { ConsentStanceCard } from '@/features/assessment/ConsentStanceCard';

interface Act3ReviewConsentProps {
  onBackToAct1: () => void;
  onKeepTalking: () => void;
}

export const Act3ReviewConsent: React.FC<Act3ReviewConsentProps> = ({
  onBackToAct1,
  onKeepTalking,
}) => {
  const navigate = useNavigate();
  const assessment = useDemoStore((s) => s.assessment);
  const updateInsight = useDemoStore((s) => s.updateInsight);
  const removeInsight = useDemoStore((s) => s.removeInsight);
  const setStanceVisibility = useDemoStore((s) => s.setStanceVisibility);
  const upsertStance = useDemoStore((s) => s.upsertStance);
  const removeStance = useDemoStore((s) => s.removeStance);
  const setCustomProfileAndEnter = useDemoStore((s) => s.setCustomProfileAndEnter);
  const clearAssessmentDirty = useDemoStore((s) => s.clearAssessmentDirty);

  const { mbti, guide } = assessment;
  const { insights, stances, exchangeCount } = guide;

  const [lookingFor, setLookingFor] = useState<LookingForMode[]>([
    'friend',
    'conversation',
    'project',
  ]);
  const [availabilityWindows, setAvailabilityWindows] = useState<string[]>([
    'weekday evenings',
    'sunday afternoons',
  ]);

  const depthSummary = useMemo(
    () => computeAssessmentDepthTier(insights, stances, exchangeCount),
    [insights, stances, exchangeCount]
  );

  const handleToggleLookingFor = (mode: LookingForMode) => {
    if (lookingFor.includes(mode)) {
      if (lookingFor.length > 1) setLookingFor(lookingFor.filter((m) => m !== mode));
    } else {
      setLookingFor([...lookingFor, mode]);
    }
  };

  const handleToggleWindow = (win: string) => {
    if (availabilityWindows.includes(win)) {
      if (availabilityWindows.length > 1) {
        setAvailabilityWindows(availabilityWindows.filter((w) => w !== win));
      }
    } else {
      setAvailabilityWindows([...availabilityWindows, win]);
    }
  };

  const handleToggleInsightVisibility = async (ins: StudentInsight, target: 'matching_only' | 'quotable') => {
    if (ins.visibility === target) return;
    if (target === 'matching_only') {
      updateInsight(ins.id, { visibility: 'matching_only' });
      return;
    }

    const ok = await requestConfirm({
      title: 'Allow matches to see this sentence?',
      consequence: 'A matched student card will be able to quote this exact sentence from you:',
      detail: `“${ins.quote}” — You can switch back to "Used for matching only" anytime.`,
      confirmLabel: 'Can be quoted to a match',
      cancelLabel: 'Keep matching-only',
      tone: 'teal',
    });
    if (ok) {
      updateInsight(ins.id, { visibility: 'quotable' });
    }
  };

  const handleToggleStanceVisibility = async (st: StudentStance, target: 'matching_only' | 'quotable') => {
    if (st.visibility === target) return;
    if (target === 'matching_only') {
      setStanceVisibility(st.statementId, 'matching_only');
      return;
    }

    const ok = await requestConfirm({
      title: 'Allow matches to read your stance reasoning?',
      consequence: `Matched students may see your view on “${st.statement}”:`,
      detail: `“${st.reasoning}” — Leaving it private still lets HORIZON match you cleanly using it.`,
      confirmLabel: 'Can be quoted to a match',
      cancelLabel: 'Keep matching-only',
      tone: 'teal',
    });
    if (ok) {
      setStanceVisibility(st.statementId, 'quotable');
    }
  };

  const handleConfirmRemoveInsight = async (ins: StudentInsight) => {
    const ok = await requestConfirm({
      title: 'Remove this reflection note?',
      consequence: 'This note will be dropped from your matching profile.',
      confirmLabel: 'Remove note',
      cancelLabel: 'Keep note',
      tone: 'danger',
    });
    if (ok) removeInsight(ins.id);
  };

  const handleConfirmRemoveStance = async (st: StudentStance) => {
    const ok = await requestConfirm({
      title: 'Remove this stance?',
      consequence: 'Your position and reasoning for this statement will no longer be used.',
      confirmLabel: 'Remove stance',
      cancelLabel: 'Keep stance',
      tone: 'danger',
    });
    if (ok) removeStance(st.statementId);
  };

  const handleSubmitProfile = async () => {
    const ok = await requestConfirm({
      title: 'Use this reflection for matching?',
      consequence:
        "We'll use this to find your matches. You can edit your answers later in the demo.",
      confirmLabel: 'Find my matches →',
      cancelLabel: 'Keep reviewing',
      tone: 'ember',
    });
    if (!ok) return;

    const profile = buildProfileFromAssessment(assessment, {
      lookingFor,
      availabilityWindows,
    });
    clearAssessmentDirty();
    setCustomProfileAndEnter(profile);
    navigate('/demo/discover');
  };

  const tierColor =
    depthSummary.tier === 'Strong'
      ? 'border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.12)] text-[#34D1BF]'
      : depthSummary.tier === 'Solid'
        ? 'border-[rgba(234,180,122,0.45)] bg-[rgba(234,180,122,0.12)] text-[#EAB47A]'
        : 'border-[rgba(235,107,58,0.45)] bg-[rgba(235,107,58,0.12)] text-[#FFAD87]';

  return (
    <section aria-labelledby="act3-review-heading" className="space-y-6">
      <div className="rounded-3xl border border-[rgba(243,238,230,0.14)] bg-[rgba(14,19,29,0.9)] p-6 sm:p-8 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.75)] space-y-7">
        {/* Header + Evidence Tier Badge */}
        <header className="flex flex-col gap-4 border-b border-[rgba(243,238,230,0.1)] pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-tech text-[0.7rem] uppercase tracking-[0.16em] text-[#EAB47A]">
              Act 3 · Review & Explicit Consent
            </p>
            <h1 id="act3-review-heading" className="font-editorial mt-1.5 text-3xl sm:text-4xl text-[#F3EEE6]">
              Here’s what I understood
            </h1>
            <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-[#C5CDD8]">
              {depthSummary.explanation}
            </p>
          </div>

          <div className="shrink-0 flex flex-col items-start sm:items-end gap-1.5">
            <span className={`rounded-full border px-3.5 py-1 font-tech text-xs uppercase tracking-[0.12em] ${tierColor}`}>
              Evidence: {depthSummary.tier}
            </span>
            <span className="font-tech text-[0.66rem] text-[#7C8798]">
              {depthSummary.insightCount} reflections · {depthSummary.stanceCount} stances
            </span>
          </div>
        </header>

        {/* 1. MBTI-Style Tendencies Sketch Recap */}
        <ConsentMbtiRecap
          result={mbti.result}
          disputedDimensions={mbti.disputedDimensions}
          onBackToAct1={onBackToAct1}
        />

        {/* 2. Evidence Cards in Your Words + Per-item Consent Toggle */}
        <section aria-label="Reflection cards in your words" className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-editorial text-2xl text-[#F3EEE6]">
              Reflections in your words ({insights.length})
            </h2>
            <p className="font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#7C8798]">
              Private (“matching only”) by default
            </p>
          </div>

          {insights.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[rgba(243,238,230,0.16)] bg-[rgba(7,9,15,0.5)] p-5 text-sm text-[#A8B1BE]">
              No conversation notes kept yet — click “Keep talking” below so the Guide has grounded
              evidence to work from.
            </div>
          ) : (
            <div className="grid gap-3.5 md:grid-cols-2">
              {insights.map((ins) => (
                <ConsentInsightCard
                  key={ins.id}
                  insight={ins}
                  onSaveInterpretation={(id, next) =>
                    updateInsight(id, {
                      interpretation: next,
                      userConfirmed: true,
                      edited: true,
                    })
                  }
                  onConfirmRemove={(target) => void handleConfirmRemoveInsight(target)}
                  onToggleVisibility={(target, vis) =>
                    void handleToggleInsightVisibility(target, vis)
                  }
                />
              ))}
            </div>
          )}
        </section>

        {/* 3. Stances & Reasoning Review */}
        {stances.length > 0 && (
          <section aria-label="Stances with reasoning" className="space-y-3">
            <h2 className="font-editorial text-2xl text-[#F3EEE6]">
              Your stances & reasoning ({stances.length})
            </h2>
            <div className="grid gap-3.5 md:grid-cols-2">
              {stances.map((st) => (
                <ConsentStanceCard
                  key={st.statementId}
                  stance={st}
                  onSaveReasoning={(target, nextReasoning) =>
                    upsertStance({ ...target, reasoning: nextReasoning })
                  }
                  onConfirmRemove={(target) => void handleConfirmRemoveStance(target)}
                  onToggleVisibility={(target, vis) =>
                    void handleToggleStanceVisibility(target, vis)
                  }
                />
              ))}
            </div>
          </section>
        )}

        {/* 4. Practical Rhythm & Connection Intent */}
        <ConsentIntentPicker
          lookingFor={lookingFor}
          availabilityWindows={availabilityWindows}
          onToggleLookingFor={handleToggleLookingFor}
          onToggleWindow={handleToggleWindow}
        />

        {/* Actions footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(243,238,230,0.1)] pt-5">
          <button
            type="button"
            onClick={onKeepTalking}
            className="min-h-[46px] rounded-full border border-[rgba(243,238,230,0.22)] px-6 py-2.5 text-sm font-medium text-[#C5CDD8] transition-colors hover:border-[#F3EEE6] hover:text-[#F3EEE6]"
          >
            ← Keep talking
          </button>

          <button
            type="button"
            onClick={() => void handleSubmitProfile()}
            className="min-h-[48px] rounded-full bg-[#EB6B3A] px-7 py-2.5 text-sm font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552]"
          >
            This feels like me →
          </button>
        </footer>
      </div>
    </section>
  );
};
