import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { STANCE_BADGE_META } from '@/data/guideAutofillSample';
import { findStudentById } from '@/data/demoStudents';
import { usePersonaSignalAnalysisQuery } from '@/features/demo/useDiscoveryQueries';
import type { MbtiDimension } from '@/types/horizon';
import { resolveEffectiveAnchor, useDemoStore } from '@/lib/demoStore';
import { OrbAvatar } from '@/components/ui/OrbAvatar';

interface SampleAnswersDrawerProps {
  reducedMotion: boolean;
}

const DIM_NAMES: Record<MbtiDimension, { left: string; right: string }> = {
  EI: { left: 'Extraversion (E)', right: 'Introversion (I)' },
  SN: { left: 'Sensing (S)', right: 'Intuition (N)' },
  TF: { left: 'Thinking (T)', right: 'Feeling (F)' },
  JP: { left: 'Judging (J)', right: 'Perceiving (P)' },
};

const CLARITY_FRACTION: Record<'Slight' | 'Moderate' | 'Clear', number> = {
  Slight: 0.28,
  Moderate: 0.62,
  Clear: 0.92,
};

export const SampleAnswersDrawer: React.FC<SampleAnswersDrawerProps> = ({ reducedMotion }) => {
  const inspectingStudentId = useDemoStore((s) => s.inspectingStudentId);
  const setInspectingStudentId = useDemoStore((s) => s.setInspectingStudentId);
  const activeUserId = useDemoStore((s) => s.activeUserId);
  const customProfile = useDemoStore((s) => s.customProfile);
  const profileOverrides = useDemoStore((s) => s.profileOverrides);

  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const anchor = resolveEffectiveAnchor({ activeUserId, customProfile, profileOverrides });
  const student = inspectingStudentId
    ? inspectingStudentId === anchor?.id
      ? anchor
      : findStudentById(inspectingStudentId)
    : undefined;

  useEffect(() => {
    if (!student) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInspectingStudentId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [student, setInspectingStudentId]);

  const analysisQuery = usePersonaSignalAnalysisQuery(student ?? null);
  const evidenceTier = analysisQuery.data?.analysis.evidenceLevel ?? null;

  const drawerNode = (
    <AnimatePresence>
      {student && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sample-answers-title"
          className="fixed inset-0 z-[75] flex justify-end"
        >
          {/* Backdrop */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            onClick={() => setInspectingStudentId(null)}
            className="absolute inset-0 bg-[rgba(5,7,12,0.72)] backdrop-blur-sm"
          />

          {/* Slide-over drawer */}
          <motion.aside
            initial={reducedMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={reducedMotion ? undefined : { x: '100%' }}
            transition={{ duration: reducedMotion ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-[540px] flex-col border-l border-[rgba(243,238,230,0.18)] bg-[#0E131D] shadow-[-24px_0_64px_rgba(0,0,0,0.78)]"
          >
            {/* Header */}
            <header className="flex items-start justify-between gap-4 border-b border-[rgba(243,238,230,0.12)] px-5 py-4 sm:px-6 sm:py-5">
              <div className="flex items-center gap-3.5 min-w-0">
                <OrbAvatar signature={student.orbSignature} size={46} />
                <div className="min-w-0">
                  <p className="font-tech text-[0.65rem] uppercase tracking-[0.15em] text-[#EAB47A]">
                    Tour Inspection · Assessment Transcript
                  </p>
                  <h2
                    id="sample-answers-title"
                    className="font-editorial truncate text-2xl text-[#F3EEE6]"
                  >
                    How {student.displayName} answered
                  </h2>
                  <p className="font-tech text-[0.7rem] text-[#34D1BF] truncate">
                    {student.program} · {student.year}
                    {evidenceTier ? ` · Evidence: ${evidenceTier}` : ''}
                  </p>
                </div>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setInspectingStudentId(null)}
                className="min-h-[42px] shrink-0 rounded-full border border-[rgba(243,238,230,0.22)] px-4 py-1.5 text-xs font-medium text-[#F3EEE6] hover:border-[#FF8552] hover:text-[#FF8552]"
              >
                Close
              </button>
            </header>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-6">
              <div className="rounded-2xl border border-[rgba(52,209,191,0.26)] bg-[rgba(52,209,191,0.07)] px-4 py-3 text-xs leading-relaxed text-[#C5CDD8]">
                In the real HORIZON, another student only sees exact quotes marked{' '}
                <strong className="text-[#F3EEE6]">Can be quoted to a match</strong>; items marked{' '}
                <strong className="text-[#F3EEE6]">Matching only</strong> stay paraphrased on match cards.
              </div>

              {/* Section 1: Act 1 MBTI-style sketch */}
              <section aria-label="Tendencies sketch" className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-tech text-[0.68rem] uppercase tracking-[0.15em] text-[#A8B1BE]">
                    Act 1 · MBTI-Style Sketch ({student.mbtiProfile?.softLetters ?? student.mbti})
                  </h3>
                  <span className="font-tech text-[0.64rem] text-[#7C8798]">
                    Qualitative clarity only
                  </span>
                </div>

                {student.mbtiProfile ? (
                  <div className="space-y-2.5">
                    {(Object.keys(DIM_NAMES) as MbtiDimension[]).map((dim) => {
                      const d = student.mbtiProfile!.dims[dim];
                      const disputed =
                        d.userDisputed || student.mbtiProfile!.disputed.includes(dim);
                      const towardRight = d.lean >= 0;
                      const widthPct = Math.round(CLARITY_FRACTION[d.clarity] * 48);

                      return (
                        <div
                          key={dim}
                          className="rounded-xl border border-[rgba(243,238,230,0.1)] bg-[rgba(7,9,15,0.6)] p-3"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-medium text-[#F3EEE6]">
                              {DIM_NAMES[dim].left} ↔ {DIM_NAMES[dim].right}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="font-tech text-[0.64rem] text-[#6FB8B0]">
                                {d.pole} · {d.clarity}
                              </span>
                              {disputed && (
                                <span className="rounded-full border border-[rgba(235,107,58,0.5)] bg-[rgba(235,107,58,0.15)] px-2 py-0.5 font-tech text-[0.58rem] uppercase tracking-[0.08em] text-[#FFAD87]">
                                  Disputed
                                </span>
                              )}
                            </div>
                          </div>
                          <div
                            aria-hidden="true"
                            className="relative mt-2 h-2 rounded-full bg-[rgba(243,238,230,0.08)] overflow-hidden"
                          >
                            <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-[rgba(243,238,230,0.28)]" />
                            <div
                              className="absolute top-0 bottom-0 rounded-full"
                              style={{
                                width: `${widthPct}%`,
                                left: towardRight ? '50%' : undefined,
                                right: !towardRight ? '50%' : undefined,
                                background: disputed ? '#EB6B3A' : '#34D1BF',
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs italic text-[#A8B1BE]">
                    Only baseline MBTI sketch ({student.mbti}) recorded so far.
                  </p>
                )}
              </section>

              {/* Section 2: Act 2 Guide Highlights */}
              <section aria-label="Guide conversation highlights" className="space-y-3">
                <h3 className="font-tech text-[0.68rem] uppercase tracking-[0.15em] text-[#EB6B3A]">
                  Act 2 · Guide Reflection Highlights ({student.insights?.length ?? 0})
                </h3>

                {!student.insights || student.insights.length === 0 ? (
                  <div className="rounded-2xl border border-[rgba(234,180,122,0.3)] bg-[rgba(234,180,122,0.06)] p-4 text-xs leading-relaxed text-[#C5CDD8]">
                    No Guide conversation insights captured yet — this persona intentionally
                    demonstrates low-evidence handling.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {student.insights.map((ins) => {
                      const isQuotable = ins.visibility === 'quotable';
                      return (
                        <article
                          key={ins.id}
                          className="rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.68)] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#34D1BF]">
                              {ins.theme}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 font-tech text-[0.58rem] uppercase tracking-[0.08em] ${
                                isQuotable
                                  ? 'border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.12)] text-[#6BE5D7]'
                                  : 'border-[rgba(243,238,230,0.16)] bg-[rgba(243,238,230,0.05)] text-[#A8B1BE]'
                              }`}
                            >
                              {isQuotable ? 'Quotable to matches' : 'Matching-only'}
                            </span>
                          </div>
                          <p className="mt-2 text-sm font-medium text-[#F3EEE6]">
                            {ins.interpretation}
                          </p>
                          <blockquote className="mt-2 border-l-2 border-[#EB6B3A] pl-3 text-xs italic leading-relaxed text-[#C5CDD8]">
                            “{ins.quote}”
                          </blockquote>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Section 3: Stances & Reasoning */}
              <section aria-label="Agree and disagree stances" className="space-y-3 pb-4">
                <h3 className="font-tech text-[0.68rem] uppercase tracking-[0.15em] text-[#EAB47A]">
                  Agree / Disagree Stances ({student.stances?.length ?? 0})
                </h3>

                {!student.stances || student.stances.length === 0 ? (
                  <p className="text-xs italic text-[#A8B1BE]">
                    No reasoned stances recorded yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {student.stances.map((st) => {
                      const meta = STANCE_BADGE_META[st.position];
                      return (
                        <article
                          key={st.statementId}
                          className="rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.68)] p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-xs font-semibold text-[#F3EEE6]">
                              “{st.statement}”
                            </p>
                            <span
                              className={`shrink-0 rounded-full border px-2.5 py-0.5 font-tech text-[0.6rem] uppercase tracking-[0.1em] ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[#C5CDD8]">
                            {st.reasoning}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );

  return typeof document !== 'undefined' ? createPortal(drawerNode, document.body) : null;
};
