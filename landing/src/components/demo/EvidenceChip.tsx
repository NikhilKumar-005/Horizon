import React, { useId, useState } from 'react';
import type { EvidenceSourceRef } from '../../engine/types';

interface EvidenceChipProps {
  fromAnswers: EvidenceSourceRef;
  candidateName: string;
  anchorName?: string;
}

export const EvidenceChip: React.FC<EvidenceChipProps> = ({
  fromAnswers,
  candidateName,
  anchorName = 'You',
}) => {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  const anchorPrivate = fromAnswers.anchorVisibility === 'matching_only';
  const candidatePrivate = fromAnswers.candidateVisibility === 'matching_only';
  const hasPrivate = anchorPrivate || candidatePrivate;

  return (
    <div className="mt-2">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[rgba(243,238,230,0.16)] bg-[rgba(7,9,15,0.55)] px-3 py-1 font-tech text-[0.68rem] uppercase tracking-[0.12em] text-[#C5CDD8] transition-colors hover:border-[#34D1BF] hover:text-[#F3EEE6]"
      >
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 rounded-full ${
            hasPrivate
              ? 'bg-[#EAB47A]'
              : 'bg-gradient-to-r from-[#EB6B3A] to-[#34D1BF]'
          }`}
        />
        <span>{hasPrivate ? 'from private answers' : 'from your answers'}</span>
        <span aria-hidden="true" className="text-[0.65rem] text-[#7C8798]">
          {open ? '−' : '+'}
        </span>
      </button>

      {open && (
        <div
          id={panelId}
          className="mt-2.5 grid gap-2.5 rounded-xl border border-[rgba(243,238,230,0.14)] bg-[rgba(7,9,15,0.78)] p-3 text-xs leading-relaxed sm:grid-cols-2"
        >
          <div className="border-l-2 border-[#EB6B3A] pl-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#FF8552]">
                {anchorName} · {fromAnswers.anchorField}
              </p>
              {anchorPrivate && (
                <span className="font-tech text-[0.58rem] uppercase tracking-[0.1em] text-[#EAB47A]">
                  (Private paraphrase)
                </span>
              )}
            </div>
            <p className="mt-1 text-[#E3E7EE]">
              {anchorPrivate ? fromAnswers.anchorQuote : `“${fromAnswers.anchorQuote}”`}
            </p>
          </div>
          <div className="border-l-2 border-[#34D1BF] pl-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#34D1BF]">
                {candidateName} · {fromAnswers.candidateField}
              </p>
              {candidatePrivate && (
                <span className="font-tech text-[0.58rem] uppercase tracking-[0.1em] text-[#EAB47A]">
                  (Private paraphrase)
                </span>
              )}
            </div>
            <p className="mt-1 text-[#E3E7EE]">
              {candidatePrivate ? fromAnswers.candidateQuote : `“${fromAnswers.candidateQuote}”`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
