import React from 'react';
import { motion } from 'framer-motion';

export const SKETCH_AXES = [
  { id: 'EI', left: 'Outward energy', right: 'Solitary recharge', pole: 'I', clarity: 'Moderate', side: 'right', pct: 32 },
  { id: 'SN', left: 'Concrete details', right: 'Big-picture patterns', pole: 'N', clarity: 'Clear', side: 'right', pct: 42 },
  { id: 'TF', left: 'Criteria first', right: 'Human impact first', pole: 'T', clarity: 'Slight', side: 'left', pct: 18 },
  { id: 'JP', left: 'Planned ahead', right: 'Flexible flow', pole: 'J', clarity: 'Moderate', side: 'left', pct: 30 },
] as const;

interface HowItWorksStepSketchProps {
  disputedAxes: string[];
  onToggleAxis: (axisId: string) => void;
  reducedMotion: boolean;
}

export const HowItWorksStepSketch: React.FC<HowItWorksStepSketchProps> = ({
  disputedAxes,
  onToggleAxis,
  reducedMotion,
}) => {
  return (
    <motion.div
      key="sketch"
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-tech text-[0.68rem] uppercase tracking-[0.14em] text-[#EB6B3A]">
          Quick (20) or Full (40) · Not official MBTI
        </span>
        <span className="font-tech text-[0.66rem] text-[#A8B1BE]">
          Click “Not quite” to dispute any bar
        </span>
      </div>

      <div className="space-y-3">
        {SKETCH_AXES.map((ax) => {
          const disputed = disputedAxes.includes(ax.id);
          return (
            <div
              key={ax.id}
              className={`rounded-xl border p-3.5 transition-colors ${
                disputed
                  ? 'border-[rgba(235,107,58,0.48)] bg-[rgba(235,107,58,0.08)]'
                  : 'border-[rgba(243,238,230,0.12)] bg-[#080B12]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#F3EEE6]">
                  {ax.clarity} lean ·{' '}
                  <span className="text-[#6BE5D7]">{ax.side === 'right' ? ax.right : ax.left}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onToggleAxis(ax.id)}
                  className={`min-h-[30px] rounded-full border px-2.5 py-0.5 font-tech text-[0.6rem] uppercase tracking-[0.08em] transition-colors ${
                    disputed
                      ? 'border-[#FF8552] bg-[rgba(235,107,58,0.2)] text-[#FFAD87]'
                      : 'border-[rgba(52,209,191,0.35)] bg-[rgba(52,209,191,0.08)] text-[#6BE5D7]'
                  }`}
                >
                  {disputed ? 'Not quite (flagged)' : 'Feels right'}
                </button>
              </div>
              <div
                aria-hidden="true"
                className="relative mt-2.5 h-2 rounded-full bg-[rgba(243,238,230,0.08)] overflow-hidden"
              >
                <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-[rgba(243,238,230,0.28)]" />
                <motion.div
                  initial={reducedMotion ? false : { width: 0 }}
                  animate={{ width: `${ax.pct}%` }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute top-0 bottom-0 rounded-full"
                  style={{
                    left: ax.side === 'right' ? '50%' : undefined,
                    right: ax.side === 'left' ? '50%' : undefined,
                    background: disputed ? '#EB6B3A' : '#34D1BF',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="border-t border-[rgba(243,238,230,0.1)] pt-3 text-xs text-[#C5CDD8]">
        A test is a rough sketch — any axis marked{' '}
        <strong className="text-[#FFAD87]">Not quite</strong> gets gently explored by The Guide next,
        and your own answer wins.
      </p>
    </motion.div>
  );
};
