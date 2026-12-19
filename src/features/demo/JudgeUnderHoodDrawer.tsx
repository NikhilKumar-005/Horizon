import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { ApiAnalyzeResponse } from '@/lib/horizonApiClient';
import type { RuleFeedbackStat } from '@/lib/demoStoreTypes';
import type { QualitativeStageStatus, StageDiagnostics } from '@/types/horizon';

interface JudgeUnderHoodDrawerProps {
  open: boolean;
  onClose: () => void;
  candidateName: string;
  anchorName: string;
  stages: StageDiagnostics[];
  reducedMotion: boolean;
  signalAnalysis?: ApiAnalyzeResponse | null;
  engineSource?: 'live-api' | 'precomputed';
  ruleFeedback?: Record<string, RuleFeedbackStat>;
}

const STATUS_STYLE: Record<QualitativeStageStatus, string> = {
  Passed: 'border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.14)] text-[#6BE5D7]',
  Strong: 'border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.14)] text-[#6BE5D7]',
  Solid: 'border-[rgba(234,180,122,0.45)] bg-[rgba(234,180,122,0.14)] text-[#EAB47A]',
  Emerging: 'border-[rgba(235,107,58,0.45)] bg-[rgba(235,107,58,0.12)] text-[#FFAD87]',
  'Not enough evidence':
    'border-[rgba(243,238,230,0.22)] bg-[rgba(243,238,230,0.06)] text-[#C5CDD8]',
  Filtered: 'border-[rgba(255,133,82,0.5)] bg-[rgba(235,107,58,0.16)] text-[#FFAD87]',
};

const SIGNAL_STATUS_CLASS: Record<string, string> = {
  established: 'border-[rgba(52,209,191,0.45)] text-[#6BE5D7]',
  emerging: 'border-[rgba(234,180,122,0.45)] text-[#EAB47A]',
  mixed: 'border-[rgba(235,107,58,0.55)] text-[#FFAD87]',
  unknown: 'border-[rgba(243,238,230,0.2)] text-[#A8B1BE]',
};

export const JudgeUnderHoodDrawer: React.FC<JudgeUnderHoodDrawerProps> = ({
  open,
  onClose,
  candidateName,
  anchorName,
  stages,
  reducedMotion,
  signalAnalysis,
  engineSource = 'precomputed',
  ruleFeedback = {},
}) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const feedbackEntries = Object.values(ruleFeedback);
  const totalConfirmed = feedbackEntries.reduce((acc, item) => acc + item.confirmed, 0);
  const totalReviewed = feedbackEntries.reduce(
    (acc, item) => acc + item.confirmed + item.rejected,
    0
  );

  const drawerNode = (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="under-hood-title"
          className="fixed inset-0 z-[75] flex justify-end"
        >
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[rgba(5,7,12,0.72)] backdrop-blur-sm"
          />

          <motion.aside
            initial={reducedMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={reducedMotion ? undefined : { x: '100%' }}
            transition={{ duration: reducedMotion ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-[540px] flex-col border-l border-[rgba(243,238,230,0.18)] bg-[#0E131D] shadow-[-24px_0_64px_rgba(0,0,0,0.8)]"
          >
            <header className="flex items-start justify-between gap-4 border-b border-[rgba(243,238,230,0.12)] px-5 py-4 sm:px-6 sm:py-5">
              <div>
                <p className="font-tech text-[0.66rem] uppercase tracking-[0.15em] text-[#34D1BF]">
                  Tour Mode · Under the Hood (6 Stages)
                </p>
                <h2 id="under-hood-title" className="font-editorial mt-1 text-2xl text-[#F3EEE6]">
                  {anchorName} ↔ {candidateName}
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[rgba(52,209,191,0.38)] bg-[rgba(52,209,191,0.1)] px-2.5 py-0.5 font-tech text-[0.58rem] uppercase tracking-[0.08em] text-[#6BE5D7]">
                    Python rule-based signal engine v1
                  </span>
                  <span className="font-tech text-[0.58rem] uppercase tracking-[0.08em] text-[#A8B1BE]">
                    {engineSource === 'live-api' ? 'Live Python API' : 'Precomputed Python JSON'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#A8B1BE]">
                  Qualitative stage diagnostics and dot meters — zero raw percentages or weights
                  exposed.
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                className="min-h-[42px] shrink-0 rounded-full border border-[rgba(243,238,230,0.22)] px-4 py-1.5 text-xs font-medium text-[#F3EEE6] hover:border-[#FF8552] hover:text-[#FF8552]"
              >
                Close
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-4">
              {stages.map((st) => (
                <article
                  key={st.stage}
                  className="rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(7,9,15,0.68)] p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-editorial text-lg text-[#F3EEE6]">{st.label}</h3>
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex items-center gap-1"
                        aria-label={`Stage strength ${st.dotLevel} of 4 dots`}
                      >
                        {[1, 2, 3, 4].map((idx) => (
                          <span
                            key={idx}
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-full ${
                              idx <= st.dotLevel
                                ? st.dotLevel >= 3
                                  ? 'bg-[#34D1BF]'
                                  : 'bg-[#EB6B3A]'
                                : 'bg-[rgba(243,238,230,0.16)]'
                            }`}
                          />
                        ))}
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-tech text-[0.6rem] uppercase tracking-[0.1em] ${STATUS_STYLE[st.status]}`}
                      >
                        {st.status}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[#C5CDD8]">{st.summary}</p>

                  {st.evidence.length > 0 && (
                    <ul className="mt-3 space-y-2 border-t border-[rgba(243,238,230,0.08)] pt-3">
                      {st.evidence.map((ev) => (
                        <li key={ev.id} className="text-xs leading-relaxed text-[#E3E7EE]">
                          <span className="font-tech mr-1.5 text-[0.6rem] uppercase tracking-[0.08em] text-[#EAB47A]">
                            [{ev.kind}]
                          </span>
                          {ev.claim}
                          <p className="mt-1 pl-3 border-l border-[rgba(52,209,191,0.3)] text-[0.7rem] text-[#A8B1BE]">
                            {anchorName}: “{ev.fromAnswers.anchorQuote}” · {candidateName}: “
                            {ev.fromAnswers.candidateQuote}”
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}

              {signalAnalysis && (
                <article className="rounded-2xl border border-[rgba(52,209,191,0.28)] bg-[rgba(7,9,15,0.68)] p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-editorial text-lg text-[#F3EEE6]">
                      Signal Engine Breakdown ({anchorName})
                    </h3>
                    <span className="font-tech text-[0.6rem] uppercase tracking-[0.1em] text-[#6BE5D7]">
                      Evidence: {signalAnalysis.evidenceLevel} ({signalAnalysis.confidenceBand})
                    </span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {Object.values(signalAnalysis.dimensions).map((dim) => (
                      <div
                        key={dim.dimension}
                        className="rounded-xl border border-[rgba(243,238,230,0.1)] bg-[rgba(14,19,29,0.75)] p-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-tech text-[0.6rem] uppercase tracking-[0.1em] text-[#F3EEE6]">
                            {dim.dimension}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 font-tech text-[0.55rem] uppercase ${
                              SIGNAL_STATUS_CLASS[dim.status] ?? SIGNAL_STATUS_CLASS.unknown
                            }`}
                          >
                            {dim.status}
                          </span>
                        </div>
                        <p className="mt-1 text-[0.72rem] text-[#C5CDD8]">
                          {dim.primaryValue
                            ? dim.primaryValue.replace(/-/g, ' ')
                            : dim.candidateValues.length > 0
                              ? dim.candidateValues.map((v) => v.replace(/-/g, ' ')).join(' vs ')
                              : 'Not enough evidence yet'}
                        </p>
                      </div>
                    ))}
                  </div>
                  {signalAnalysis.signals.length > 0 && (
                    <div className="border-t border-[rgba(243,238,230,0.08)] pt-2.5 space-y-1.5">
                      <p className="font-tech text-[0.58rem] uppercase tracking-[0.1em] text-[#A8B1BE]">
                        Verified Rule Citations ({signalAnalysis.signals.length})
                      </p>
                      {signalAnalysis.signals.slice(0, 5).map((sig, idx) => (
                        <p key={`${sig.ruleId}-${idx}`} className="text-[0.7rem] text-[#C5CDD8]">
                          <span className="font-tech text-[#EAB47A] mr-1.5">{sig.ruleId}</span>“
                          {sig.quote}” → {sig.value}
                        </p>
                      ))}
                    </div>
                  )}
                </article>
              )}

              <article className="rounded-2xl border border-[rgba(234,180,122,0.28)] bg-[rgba(7,9,15,0.68)] p-4 sm:p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-editorial text-lg text-[#F3EEE6]">
                    Rule Confirmation Telemetry
                  </h3>
                  <span className="font-tech text-[0.6rem] uppercase tracking-[0.1em] text-[#EAB47A]">
                    {totalReviewed > 0
                      ? `Confirmed by users: ${totalConfirmed} of ${totalReviewed}`
                      : 'Confirmed by users: 0 of 0 (session)'}
                  </span>
                </div>
                {feedbackEntries.length === 0 ? (
                  <p className="text-xs text-[#A8B1BE]">
                    No session rule edits or rejections recorded yet — interact with reflection
                    cards in the Guide to measure per-rule acceptance.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {feedbackEntries.map((item) => {
                      const total = item.confirmed + item.rejected;
                      const needsReview =
                        item.rejected > item.confirmed ||
                        (item.rejected >= 2 && item.rejected / Math.max(total, 1) >= 0.4);
                      return (
                        <li
                          key={item.ruleId}
                          className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#C5CDD8]"
                        >
                          <span className="font-tech text-[0.66rem] text-[#F3EEE6]">
                            {item.ruleId}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="font-tech text-[0.62rem]">
                              Confirmed by users: {item.confirmed} of {total}
                            </span>
                            {needsReview && (
                              <span className="rounded-full border border-[rgba(235,107,58,0.55)] bg-[rgba(235,107,58,0.16)] px-2 py-0.5 font-tech text-[0.55rem] uppercase text-[#FFAD87]">
                                Flagged for review
                              </span>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </article>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );

  return typeof document !== 'undefined' ? createPortal(drawerNode, document.body) : null;
};
