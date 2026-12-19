import React from 'react';
import { motion } from 'framer-motion';

interface HowItWorksStepConversationProps {
  stancePick: 'agree' | 'mixed' | 'disagree';
  onPickStance: (pick: 'agree' | 'mixed' | 'disagree') => void;
  reducedMotion: boolean;
}

export const HowItWorksStepConversation: React.FC<HowItWorksStepConversationProps> = ({
  stancePick,
  onPickStance,
  reducedMotion,
}) => {
  return (
    <motion.div
      key="conversation"
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="grid gap-4 sm:grid-cols-[1.15fr_0.9fr]"
    >
      <div className="space-y-3">
        <div className="rounded-xl border border-[rgba(52,209,191,0.25)] bg-[#080B12] p-3.5 text-xs leading-relaxed text-[#E3E7EE]">
          <p className="font-tech text-[0.58rem] uppercase tracking-[0.12em] text-[#6BE5D7] mb-1">
            The Guide · Gentle mismatch check
          </p>
          “On the sketch you leaned toward planning ahead, yet your story sounded spontaneous. Which
          feels truer day to day?”
        </div>

        <div className="rounded-xl border border-[rgba(235,107,58,0.35)] bg-[rgba(235,107,58,0.1)] p-3.5 text-xs leading-relaxed text-[#F3EEE6]">
          <p className="font-tech text-[0.58rem] uppercase tracking-[0.12em] text-[#FFAD87] mb-1">
            Student reply · Your answer wins
          </p>
          “Honestly, I plan deadlines tightly, though with weekends I love staying open-ended.”
        </div>

        <div className="rounded-xl border border-[rgba(234,180,122,0.3)] bg-[rgba(234,180,122,0.06)] p-3.5 space-y-2">
          <p className="font-tech text-[0.58rem] uppercase tracking-[0.12em] text-[#EAB47A]">
            Stance card · What’s behind that?
          </p>
          <p className="text-xs font-medium text-[#F3EEE6]">
            “Honesty matters more than keeping the peace.”
          </p>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Preview stance position">
            {(['agree', 'mixed', 'disagree'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                role="radio"
                aria-checked={stancePick === pos}
                onClick={() => onPickStance(pos)}
                className={`min-h-[28px] rounded-full border px-2.5 py-0.5 font-tech text-[0.58rem] uppercase tracking-[0.08em] ${
                  stancePick === pos
                    ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.18)] text-[#F3EEE6]'
                    : 'border-[rgba(243,238,230,0.16)] text-[#A8B1BE]'
                }`}
              >
                {pos}
              </button>
            ))}
          </div>
          <p className="text-[0.7rem] italic text-[#C5CDD8]">
            “{stancePick === 'mixed'
              ? 'Candor protects trust, though timing and grace matter too.'
              : stancePick === 'agree'
                ? 'Unspoken politeness turns into quiet distance later.'
                : 'Preserving safety comes first when someone is raw.'}”
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[rgba(243,238,230,0.14)] bg-[#080B12] p-4 flex flex-col justify-between gap-3">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="font-tech text-[0.6rem] uppercase tracking-[0.12em] text-[#34D1BF]">
              What I’m understanding
            </p>
            <span
              aria-label="Theme constellation progress: 2 of 7 surfaced"
              className="inline-flex items-center gap-1"
            >
              {[true, true, false, false, false, false, false].map((lit, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    lit ? 'bg-[#FF8552]' : 'bg-[rgba(243,238,230,0.2)]'
                  }`}
                />
              ))}
            </span>
          </div>
          <div className="rounded-xl border border-[rgba(235,107,58,0.3)] bg-[rgba(14,19,29,0.85)] p-3 space-y-2">
            <div className="flex items-center justify-between gap-1">
              <span className="font-tech text-[0.58rem] uppercase text-[#6BE5D7]">
                Communication
              </span>
              <span className="font-tech text-[0.56rem] text-[#A8B1BE]">Editable / Removable</span>
            </div>
            <p className="text-xs font-medium text-[#F3EEE6]">
              User-confirmed rhythm: structured deadlines, spontaneous weekends.
            </p>
            <blockquote className="border-l-2 border-[#EB6B3A] pl-2.5 text-[0.7rem] italic text-[#C5CDD8]">
              “I plan deadlines tightly, though with weekends I love staying open-ended.”
            </blockquote>
          </div>
          <div className="rounded-xl border border-[rgba(243,238,230,0.12)] bg-[rgba(14,19,29,0.55)] p-3 space-y-1">
            <span className="font-tech text-[0.56rem] uppercase text-[#EAB47A]">
              Values · Reasoned stance
            </span>
            <p className="text-[0.72rem] text-[#E3E7EE]">
              Pairs direct honesty with careful timing so trust holds.
            </p>
          </div>
        </div>
        <p className="text-[0.7rem] text-[#A8B1BE]">
          All 7 topics are skippable; sensitive topics are never pushed.
        </p>
      </div>
    </motion.div>
  );
};
