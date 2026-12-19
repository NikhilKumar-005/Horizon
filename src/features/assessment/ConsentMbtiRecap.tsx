import React from 'react';
import { DIMENSION_LABELS } from '@/data/mbtiQuestions';
import type { MbtiAssessmentProfile, MbtiDimension } from '@/types/horizon';

interface ConsentMbtiRecapProps {
  result: MbtiAssessmentProfile | null;
  disputedDimensions: MbtiDimension[];
  onBackToAct1: () => void;
}

const ORDERED_DIMS: MbtiDimension[] = ['EI', 'SN', 'TF', 'JP'];

export const ConsentMbtiRecap: React.FC<ConsentMbtiRecapProps> = ({
  result,
  disputedDimensions,
  onBackToAct1,
}) => (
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

    {result ? (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ORDERED_DIMS.map((dim) => {
          const res = result.dims[dim];
          const meta = DIMENSION_LABELS[dim];
          const disputed = disputedDimensions.includes(dim);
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
        Act 1 tendencies sketch not completed yet — return to Act 1 if you’d like to fill it in.
      </p>
    )}
  </section>
);
