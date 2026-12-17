import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DIMENSION_LABELS } from '../../data/mbtiQuestions';
import {
  buildProfileFromAssessment,
  computeAssessmentDepthTier,
} from '../../engine/profileBuilder';
import type {
  LookingForMode,
  MbtiDimension,
  StudentInsight,
  StudentStance,
} from '../../engine/types';
import { requestConfirm } from '../../store/confirmStore';
import { useDemoStore } from '../../store/demoStore';

interface Act3ReviewConsentProps {
  onBackToAct1: () => void;
  onKeepTalking: () => void;
}

const MODE_OPTIONS: { id: LookingForMode; label: string }[] = [
  { id: 'friend', label: 'Friend' },
  { id: 'study', label: 'Study partner' },
  { id: 'project', label: 'Project collaborator' },
  { id: 'conversation', label: 'Deep conversation' },
];

const WINDOW_OPTIONS = [
  'weekday mornings',
  'weekday afternoons',
  'weekday evenings',
  'saturday afternoons',
  'sunday afternoons',
];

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
  const [editingInsightId, setEditingInsightId] = useState<string | null>(null);
  const [insightEditDraft, setInsightEditDraft] = useState('');
  const [editingStanceId, setEditingStanceId] = useState<string | null>(null);
  const [stanceEditDraft, setStanceEditDraft] = useState('');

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

  const orderedDims: MbtiDimension[] = ['EI', 'SN', 'TF', 'JP'];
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
        <section aria-label="MBTI-style tendencies summary" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial text-2xl text-[#F3EEE6]">
              Tendencies sketch & your corrections
            </h2>
            <button
              type="button"
              onClick={onBackToAct1}
              className="font-tech text-xs uppercase tracking-[0.1em] text-[#34D1BF] hover:underline"
            >
              Adjust sketch →
            </button>
          </div>

          {mbti.result ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {orderedDims.map((dim) => {
                const res = mbti.result!.dims[dim];
                const meta = DIMENSION_LABELS[dim];
                const disputed = mbti.disputedDimensions.includes(dim);
                const poleWord =
                  res.pole === 'X'
                    ? 'Balanced (X)'
                    : res.pole === meta.leftPole
                      ? meta.leftName.split(' ')[0]
                      : meta.rightName.split(' ')[0];

                return (
                  <div
                    key={dim}
                    className={`rounded-2xl border p-3.5 ${
                      disputed
                        ? 'border-[rgba(235,107,58,0.45)] bg-[rgba(235,107,58,0.08)]'
                        : 'border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.58)]'
                    }`}
                  >
                    <p className="font-tech text-[0.62rem] uppercase tracking-[0.12em] text-[#7C8798]">
                      {meta.title}
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#F3EEE6]">
                      {res.clarity} · <span className="text-[#34D1BF]">{poleWord}</span>
                    </p>
                    {disputed && (
                      <p className="mt-1.5 font-tech text-[0.62rem] uppercase tracking-[0.08em] text-[#FFAD87]">
                        Disputed · Down-weighted
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-[#7C8798]">
              Act 1 tendencies sketch not completed yet — return to Act 1 if you’d like to fill it
              in.
            </p>
          )}
        </section>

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
              {insights.map((ins) => {
                const isEd = editingInsightId === ins.id;
                const isQuotable = ins.visibility === 'quotable';

                return (
                  <article
                    key={ins.id}
                    className="flex flex-col justify-between rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(7,9,15,0.68)] p-4 sm:p-5"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full border border-[rgba(52,209,191,0.34)] bg-[rgba(52,209,191,0.1)] px-2.5 py-0.5 font-tech text-[0.62rem] uppercase tracking-[0.1em] text-[#6FB8B0]">
                          {ins.theme}
                        </span>
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingInsightId(ins.id);
                              setInsightEditDraft(ins.interpretation);
                            }}
                            className="font-tech text-[0.62rem] uppercase tracking-[0.1em] text-[#C5CDD8] hover:text-[#34D1BF]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleConfirmRemoveInsight(ins)}
                            className="font-tech text-[0.62rem] uppercase tracking-[0.1em] text-[#A8B1BE] hover:text-[#FF8552]"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      {isEd ? (
                        <div className="mt-2.5 space-y-2">
                          <input
                            type="text"
                            aria-label="Edit reflection summary"
                            value={insightEditDraft}
                            onChange={(e) => setInsightEditDraft(e.target.value)}
                            className="w-full min-h-[38px] rounded-lg border border-[rgba(52,209,191,0.45)] bg-[rgba(14,19,29,0.9)] px-3 text-xs text-[#F3EEE6]"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (insightEditDraft.trim()) {
                                  updateInsight(ins.id, {
                                    interpretation: insightEditDraft.trim(),
                                    userConfirmed: true,
                                    edited: true,
                                  });
                                }
                                setEditingInsightId(null);
                              }}
                              className="min-h-[32px] rounded-full bg-[#34D1BF] px-3 text-xs font-semibold text-[#07090F]"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingInsightId(null)}
                              className="min-h-[32px] rounded-full border border-[rgba(243,238,230,0.2)] px-3 text-xs text-[#A8B1BE]"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-2.5 text-sm font-medium text-[#F3EEE6]">
                          {ins.interpretation}
                        </p>
                      )}

                      <p className="mt-2 border-l-2 border-[rgba(235,107,58,0.5)] pl-3 text-xs italic leading-relaxed text-[#C5CDD8]">
                        “{ins.quote}”
                      </p>
                    </div>

                    {/* Explicit Consent Switch */}
                    <div
                      className="mt-4 pt-3 border-t border-[rgba(243,238,230,0.09)] flex flex-col gap-1.5"
                      role="group"
                      aria-label={`Visibility for ${ins.theme}`}
                    >
                      <button
                        type="button"
                        aria-pressed={!isQuotable}
                        onClick={() => void handleToggleInsightVisibility(ins, 'matching_only')}
                        className={`min-h-[36px] w-full text-left rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                          !isQuotable
                            ? 'border-[rgba(243,238,230,0.38)] bg-[rgba(243,238,230,0.1)] text-[#F3EEE6]'
                            : 'border-[rgba(243,238,230,0.12)] text-[#7C8798] hover:text-[#C5CDD8]'
                        }`}
                      >
                        {!isQuotable ? '● ' : '○ '}Used for matching only
                      </button>

                      <button
                        type="button"
                        aria-pressed={isQuotable}
                        onClick={() => void handleToggleInsightVisibility(ins, 'quotable')}
                        className={`min-h-[36px] w-full text-left rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                          isQuotable
                            ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.14)] text-[#F3EEE6]'
                            : 'border-[rgba(243,238,230,0.12)] text-[#A8B1BE] hover:border-[rgba(52,209,191,0.45)]'
                        }`}
                      >
                        {isQuotable ? '● ' : '○ '}Can be quoted to a match (they will see this
                        sentence)
                      </button>
                    </div>
                  </article>
                );
              })}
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
              {stances.map((st) => {
                const isQuotable = st.visibility === 'quotable';
                const isEd = editingStanceId === st.statementId;

                return (
                  <article
                    key={st.statementId}
                    className="flex flex-col justify-between rounded-2xl border border-[rgba(234,180,122,0.28)] bg-[rgba(7,9,15,0.68)] p-4 sm:p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="rounded-full border border-[rgba(234,180,122,0.4)] px-2.5 py-0.5 font-tech text-[0.62rem] uppercase text-[#EAB47A]">
                          {st.position}
                        </span>
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingStanceId(st.statementId);
                              setStanceEditDraft(st.reasoning);
                            }}
                            className="font-tech text-[0.62rem] uppercase tracking-[0.1em] text-[#C5CDD8] hover:text-[#34D1BF]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleConfirmRemoveStance(st)}
                            className="font-tech text-[0.62rem] uppercase tracking-[0.1em] text-[#A8B1BE] hover:text-[#FF8552]"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <p className="mt-2 text-sm font-medium text-[#F3EEE6]">“{st.statement}”</p>

                      {isEd ? (
                        <div className="mt-2.5 space-y-2">
                          <input
                            type="text"
                            value={stanceEditDraft}
                            onChange={(e) => setStanceEditDraft(e.target.value)}
                            className="w-full min-h-[38px] rounded-lg border border-[rgba(234,180,122,0.45)] bg-[rgba(14,19,29,0.9)] px-3 text-xs text-[#F3EEE6]"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (stanceEditDraft.trim()) {
                                  upsertStance({ ...st, reasoning: stanceEditDraft.trim() });
                                }
                                setEditingStanceId(null);
                              }}
                              className="min-h-[32px] rounded-full bg-[#EAB47A] px-3 text-xs font-semibold text-[#07090F]"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingStanceId(null)}
                              className="min-h-[32px] rounded-full border border-[rgba(243,238,230,0.2)] px-3 text-xs text-[#A8B1BE]"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-2 border-l-2 border-[#EAB47A] pl-3 text-xs italic text-[#C5CDD8]">
                          “{st.reasoning}”
                        </p>
                      )}
                    </div>

                    <div
                      className="mt-4 pt-3 border-t border-[rgba(243,238,230,0.09)] flex flex-col gap-1.5"
                      role="group"
                      aria-label={`Visibility for stance ${st.statementId}`}
                    >
                      <button
                        type="button"
                        aria-pressed={!isQuotable}
                        onClick={() => void handleToggleStanceVisibility(st, 'matching_only')}
                        className={`min-h-[36px] w-full text-left rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                          !isQuotable
                            ? 'border-[rgba(243,238,230,0.38)] bg-[rgba(243,238,230,0.1)] text-[#F3EEE6]'
                            : 'border-[rgba(243,238,230,0.12)] text-[#7C8798] hover:text-[#C5CDD8]'
                        }`}
                      >
                        {!isQuotable ? '● ' : '○ '}Used for matching only
                      </button>

                      <button
                        type="button"
                        aria-pressed={isQuotable}
                        onClick={() => void handleToggleStanceVisibility(st, 'quotable')}
                        className={`min-h-[36px] w-full text-left rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                          isQuotable
                            ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.14)] text-[#F3EEE6]'
                            : 'border-[rgba(243,238,230,0.12)] text-[#A8B1BE] hover:border-[rgba(52,209,191,0.45)]'
                        }`}
                      >
                        {isQuotable ? '● ' : '○ '}Can be quoted to a match (they will see this
                        sentence)
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. Practical Rhythm & Connection Intent */}
        <section
          aria-label="Connection intent and campus timing"
          className="grid gap-4 rounded-2xl border border-[rgba(243,238,230,0.1)] bg-[rgba(7,9,15,0.52)] p-4 sm:grid-cols-2"
        >
          <div>
            <p className="font-tech text-[0.66rem] uppercase tracking-[0.12em] text-[#C5CDD8] mb-2">
              Open to connecting as
            </p>
            <div className="flex flex-wrap gap-2">
              {MODE_OPTIONS.map((m) => {
                const active = lookingFor.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleToggleLookingFor(m.id)}
                    className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs transition-colors ${
                      active
                        ? 'border-[#EB6B3A] bg-[rgba(235,107,58,0.18)] text-[#F3EEE6]'
                        : 'border-[rgba(243,238,230,0.16)] text-[#A8B1BE]'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="font-tech text-[0.66rem] uppercase tracking-[0.12em] text-[#C5CDD8] mb-2">
              Usual campus windows
            </p>
            <div className="flex flex-wrap gap-2">
              {WINDOW_OPTIONS.map((win) => {
                const active = availabilityWindows.includes(win);
                return (
                  <button
                    key={win}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleToggleWindow(win)}
                    className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs transition-colors ${
                      active
                        ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.14)] text-[#F3EEE6]'
                        : 'border-[rgba(243,238,230,0.16)] text-[#A8B1BE]'
                    }`}
                  >
                    {win}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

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
