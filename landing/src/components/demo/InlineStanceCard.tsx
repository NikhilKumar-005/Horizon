import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { GuideStancePrompt } from '../../engine/guideFallback';
import type { StancePosition, StudentStance } from '../../engine/types';

interface InlineStanceCardProps {
  stance: GuideStancePrompt;
  existingAnswer?: StudentStance;
  disabled?: boolean;
  reducedMotion: boolean;
  onSaveStance: (position: StancePosition, reasoning: string) => void;
}

const POSITION_OPTS: { id: StancePosition; label: string }[] = [
  { id: 'agree', label: 'Agree' },
  { id: 'mixed', label: 'Mixed / depends' },
  { id: 'disagree', label: 'Disagree' },
];

export const InlineStanceCard: React.FC<InlineStanceCardProps> = ({
  stance,
  existingAnswer,
  disabled = false,
  reducedMotion,
  onSaveStance,
}) => {
  const [position, setPosition] = useState<StancePosition | null>(
    existingAnswer?.position ?? null
  );
  const [reasoning, setReasoning] = useState(existingAnswer?.reasoning ?? '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (existingAnswer) {
    return (
      <div className="my-2 rounded-2xl border border-[rgba(234,180,122,0.32)] bg-[rgba(234,180,122,0.08)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-tech text-[0.62rem] uppercase tracking-[0.14em] text-[#EAB47A]">
            Stance Card · Saved
          </span>
          <span className="rounded-full border border-[rgba(234,180,122,0.45)] bg-[rgba(7,9,15,0.65)] px-2.5 py-0.5 font-tech text-[0.62rem] uppercase text-[#F3EEE6]">
            {existingAnswer.position}
          </span>
        </div>
        <p className="mt-1.5 text-sm font-medium text-[#F3EEE6]">“{stance.statement}”</p>
        <p className="mt-2 border-l-2 border-[#EAB47A] pl-2.5 text-xs italic text-[#D4DCE6]">
          Your reasoning: “{existingAnswer.reasoning}”
        </p>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!position) {
      setErrorMsg('Pick Agree, Mixed, or Disagree first.');
      return;
    }
    const cleanReason = reasoning.trim();
    if (cleanReason.length < 6) {
      setErrorMsg('Share a quick line on what is behind your view — reasoning matters more than a vote.');
      return;
    }
    setErrorMsg(null);
    onSaveStance(position, cleanReason);
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
      className="my-2 rounded-2xl border border-[rgba(234,180,122,0.42)] bg-[linear-gradient(150deg,rgba(234,180,122,0.1),rgba(7,9,15,0.88))] p-4 sm:p-5"
    >
      <p className="font-tech text-[0.64rem] uppercase tracking-[0.15em] text-[#EAB47A]">
        Quick Stance Check · Reasoning Matters Most
      </p>
      <p className="font-editorial mt-1.5 text-xl text-[#F3EEE6]">“{stance.statement}”</p>

      <div className="mt-3.5 flex flex-wrap gap-2" role="group" aria-label={`Stance on: ${stance.statement}`}>
        {POSITION_OPTS.map((opt) => {
          const active = position === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              onClick={() => {
                setPosition(opt.id);
                setErrorMsg(null);
              }}
              className={`min-h-[38px] rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                active
                  ? 'border-[#EAB47A] bg-[#EAB47A] text-[#07090F]'
                  : 'border-[rgba(243,238,230,0.2)] bg-[rgba(14,19,29,0.75)] text-[#C5CDD8] hover:border-[#EAB47A] hover:text-[#F3EEE6]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {position && (
        <div className="mt-3.5 space-y-2.5">
          <label
            htmlFor={`reason-${stance.statementId}`}
            className="block font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#C5CDD8]"
          >
            What’s behind that?
          </label>
          <input
            id={`reason-${stance.statementId}`}
            type="text"
            maxLength={280}
            disabled={disabled}
            placeholder="A sentence in your own words…"
            value={reasoning}
            onChange={(e) => {
              setReasoning(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            className="w-full min-h-[42px] rounded-xl border border-[rgba(243,238,230,0.2)] bg-[rgba(7,9,15,0.8)] px-3.5 text-sm text-[#F3EEE6] placeholder:text-[#7C8798]"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={disabled}
              className="min-h-[40px] rounded-full bg-[#F3EEE6] px-4 py-1.5 text-xs font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552]"
            >
              Save reasoning →
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <p role="alert" className="mt-2 text-xs text-[#FF8552]">
          {errorMsg}
        </p>
      )}
    </motion.form>
  );
};
