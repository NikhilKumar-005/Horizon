import React from 'react';
import { motion } from 'framer-motion';
import { DIMENSION_LABELS } from '@/data/mbtiQuestions';
import type { MbtiAssessmentProfile, MbtiDimension } from '@/types/horizon';

interface MbtiSketchResultsProps {
  mode: 'quick' | 'full';
  computedProfile: MbtiAssessmentProfile;
  disputedDimensions: MbtiDimension[];
  headingRef: React.RefObject<HTMLHeadingElement>;
  reducedMotion: boolean;
  onToggleDispute: (dim: MbtiDimension) => void;
  onReviewQuestions: () => void;
  onGoDeeper: () => void;
  onContinueAct2: () => void;
}

const ORDERED_DIMS: MbtiDimension[] = ['EI', 'SN', 'TF', 'JP'];

export const MbtiSketchResults: React.FC<MbtiSketchResultsProps> = ({
  mode,
  computedProfile,
  disputedDimensions,
  headingRef,
  reducedMotion,
  onToggleDispute,
  onReviewQuestions,
  onGoDeeper,
  onContinueAct2,
}) => {
  return (
    <section aria-labelledby="act1-results-heading" className="space-y-6">
      <div className="rounded-3xl border border-[rgba(243,238,230,0.14)] bg-[rgba(14,19,29,0.9)] p-6 sm:p-8 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.75)]">
        <p className="font-tech text-[0.7rem] uppercase tracking-[0.16em] text-[#34D1BF]">
          Act 1 Complete · Rough Sketch ({mode === 'quick' ? 'Quick 20' : 'Full 40'})
        </p>

        <h1
          id="act1-results-heading"
          ref={headingRef}
          tabIndex={-1}
          className="font-editorial mt-2 text-3xl sm:text-4xl text-[#F3EEE6] focus:outline-none"
        >
          Here is your starting sketch
        </h1>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(235,107,58,0.28)] bg-[rgba(235,107,58,0.08)] px-4 py-3.5">
          <p className="text-sm text-[#E3E7EE]">
            Tests like this are a rough sketch.{' '}
            <strong className="font-medium text-[#F3EEE6]">
              The next part is where you correct it.
            </strong>
          </p>
          <span className="rounded-full border border-[rgba(243,238,230,0.18)] bg-[rgba(7,9,15,0.65)] px-3 py-1 font-tech text-[0.68rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
            Soft letters: {computedProfile.softLetters}
          </span>
        </div>

        <div className="mt-7 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-editorial text-2xl text-[#F3EEE6]">Does this feel like you?</h2>
            <p className="font-tech text-[0.66rem] uppercase tracking-[0.12em] text-[#7C8798]">
              Mark “Not quite” anywhere the sketch missed
            </p>
          </div>

          {ORDERED_DIMS.map((dim) => {
            const res = computedProfile.dims[dim];
            const meta = DIMENSION_LABELS[dim];
            const disputed = disputedDimensions.includes(dim);
            const absPct = Math.round(Math.min(1, Math.abs(res.lean)) * 48);
            const towardRight = res.lean >= 0;
            const dominantWord =
              res.pole === 'X'
                ? 'Balanced across both'
                : res.pole === meta.leftPole
                  ? meta.leftName.split(' ')[0]
                  : meta.rightName.split(' ')[0];

            return (
              <div
                key={dim}
                className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                  disputed
                    ? 'border-[rgba(235,107,58,0.5)] bg-[rgba(235,107,58,0.08)]'
                    : 'border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.55)]'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-tech text-[0.68rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
                      {meta.title}
                    </p>
                    <p className="mt-1 text-base font-medium text-[#F3EEE6]">
                      {res.clarity} lean · <span className="text-[#34D1BF]">{dominantWord}</span>
                    </p>
                  </div>

                  <div
                    className="flex items-center gap-2 shrink-0"
                    role="group"
                    aria-label={`Confirm ${meta.title}`}
                  >
                    <button
                      type="button"
                      aria-pressed={!disputed}
                      onClick={() => {
                        if (disputed) onToggleDispute(dim);
                      }}
                      className={`min-h-[38px] rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                        !disputed
                          ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.16)] text-[#F3EEE6]'
                          : 'border-[rgba(243,238,230,0.16)] text-[#A8B1BE] hover:text-[#F3EEE6]'
                      }`}
                    >
                      Feels right
                    </button>
                    <button
                      type="button"
                      aria-pressed={disputed}
                      onClick={() => {
                        if (!disputed) onToggleDispute(dim);
                      }}
                      className={`min-h-[38px] rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                        disputed
                          ? 'border-[#FF8552] bg-[rgba(235,107,58,0.22)] text-[#F3EEE6]'
                          : 'border-[rgba(243,238,230,0.16)] text-[#A8B1BE] hover:text-[#F3EEE6]'
                      }`}
                    >
                      Not quite
                    </button>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-xs text-[#C5CDD8] mb-1.5">
                    <span>{meta.leftName}</span>
                    <span>{meta.rightName}</span>
                  </div>
                  <div
                    className="relative h-3 rounded-full bg-[rgba(243,238,230,0.08)] overflow-hidden"
                    aria-hidden="true"
                  >
                    <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-[rgba(243,238,230,0.3)] z-10" />
                    <motion.div
                      initial={reducedMotion ? false : { width: 0 }}
                      animate={{ width: `${Math.max(4, absPct)}%` }}
                      transition={{ duration: reducedMotion ? 0 : 0.72, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute top-0 bottom-0 rounded-full"
                      style={{
                        left: towardRight ? '50%' : undefined,
                        right: !towardRight ? '50%' : undefined,
                        background: towardRight
                          ? 'linear-gradient(90deg, #EAB47A, #34D1BF)'
                          : 'linear-gradient(270deg, #EAB47A, #EB6B3A)',
                      }}
                    />
                  </div>
                </div>

                {disputed && (
                  <p className="mt-2.5 text-xs text-[#FFAD87]">
                    Flagged — the Guide will ask gently about what fits better day to day in Act 2.
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {computedProfile.contextNotes.length > 0 && (
          <div className="mt-6 rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.62)] p-4 sm:p-5">
            <p className="font-tech text-[0.68rem] uppercase tracking-[0.14em] text-[#EAB47A]">
              Context notes carried into Act 2 ({computedProfile.contextNotes.length})
            </p>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#C5CDD8]">
              {computedProfile.contextNotes.map((cn) => (
                <li key={cn.questionId} className="border-l-2 border-[#EAB47A] pl-3">
                  <span className="text-[#7C8798]">{cn.prompt}</span>
                  <br />
                  <span className="text-[#F3EEE6]">“{cn.note}”</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(243,238,230,0.1)] pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onReviewQuestions}
              className="min-h-[46px] rounded-full border border-[rgba(243,238,230,0.2)] px-5 py-2 text-sm text-[#C5CDD8] hover:text-[#F3EEE6]"
            >
              ← Review questions
            </button>

            {mode === 'quick' && (
              <button
                type="button"
                onClick={onGoDeeper}
                className="min-h-[46px] rounded-full border border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.08)] px-5 py-2 text-sm font-medium text-[#34D1BF] transition-colors hover:bg-[rgba(52,209,191,0.18)]"
              >
                Go deeper (add 20 more · ~4 min)
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onContinueAct2}
            className="min-h-[48px] rounded-full bg-[#EB6B3A] px-7 py-2.5 text-sm font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552]"
          >
            Continue to the Guide (Act 2) →
          </button>
        </div>
      </div>
    </section>
  );
};
