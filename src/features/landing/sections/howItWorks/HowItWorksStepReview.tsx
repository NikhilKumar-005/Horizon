import React from 'react';
import { motion } from 'framer-motion';

interface HowItWorksStepReviewProps {
  itemVis: 'matching_only' | 'quotable';
  onSetVis: (vis: 'matching_only' | 'quotable') => void;
  reducedMotion: boolean;
}

export const HowItWorksStepReview: React.FC<HowItWorksStepReviewProps> = ({
  itemVis,
  onSetVis,
  reducedMotion,
}) => {
  return (
    <motion.div
      key="review"
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
    >
      <p className="font-editorial text-2xl text-[#F3EEE6]">“Here’s what I understood.”</p>
      <div className="rounded-xl border border-[rgba(243,238,230,0.14)] bg-[#080B12] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-tech text-[0.62rem] uppercase tracking-[0.12em] text-[#34D1BF]">
            Under stress · Verified reflection
          </span>
          <span className="font-tech text-[0.6rem] text-[#EAB47A]">Private by default</span>
        </div>
        <p className="text-sm text-[#F3EEE6]">
          Takes thirty quiet minutes walking outside before talking things through.
        </p>
        <blockquote className="border-l-2 border-[#EB6B3A] pl-3 text-xs italic text-[#C5CDD8]">
          “When midterms pile up I need thirty quiet minutes alone to untangle the stack before
          talking.”
        </blockquote>

        <div className="grid sm:grid-cols-2 gap-2 pt-2">
          <button
            type="button"
            aria-pressed={itemVis === 'matching_only'}
            onClick={() => onSetVis('matching_only')}
            className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-left text-xs transition-colors ${
              itemVis === 'matching_only'
                ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.14)] text-[#F3EEE6]'
                : 'border-[rgba(243,238,230,0.14)] text-[#A8B1BE]'
            }`}
          >
            ● Used for matching only
          </button>
          <button
            type="button"
            aria-pressed={itemVis === 'quotable'}
            onClick={() => onSetVis('quotable')}
            className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-left text-xs transition-colors ${
              itemVis === 'quotable'
                ? 'border-[#EB6B3A] bg-[rgba(235,107,58,0.16)] text-[#F3EEE6]'
                : 'border-[rgba(243,238,230,0.14)] text-[#A8B1BE]'
            }`}
          >
            ○ Can be quoted to a match
          </button>
        </div>
      </div>

      <p className="text-xs text-[#C5CDD8]">
        Currently set to{' '}
        <strong className="text-[#F3EEE6]">
          {itemVis === 'matching_only'
            ? 'Matching only (matches only see a grounded paraphrase)'
            : 'Can be quoted (exact sentence appears behind a “from your answers” chip)'}
        </strong>
        .
      </p>
    </motion.div>
  );
};
