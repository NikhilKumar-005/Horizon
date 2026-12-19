import React from 'react';
import { motion } from 'framer-motion';

interface HowItWorksStepDiscoveryProps {
  holding: boolean;
  holdPct: number;
  holdComplete: boolean;
  onStartHold: () => void;
  onStopHold: () => void;
  reducedMotion: boolean;
}

const DISCOVERY_LEADS = [
  {
    title: 'Shared Ground Lead · CS & Philosophy',
    why: 'Converges on intellectual humility and mechanistic interpretability.',
    hue: '#EB6B3A',
  },
  {
    title: 'Complementary Lead · Design & Social Innovation',
    why: 'Brings prototyping fluency paired with patient listening habits.',
    hue: '#34D1BF',
  },
  {
    title: 'Practical Fit Lead · Applied Systems',
    why: 'Aligned weekday evening library hours and mutual project focus.',
    hue: '#EAB47A',
  },
];

export const HowItWorksStepDiscovery: React.FC<HowItWorksStepDiscoveryProps> = ({
  holding,
  holdPct,
  holdComplete,
  onStartHold,
  onStopHold,
  reducedMotion,
}) => {
  return (
    <motion.div
      key="discovery"
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[rgba(235,107,58,0.34)] bg-[rgba(235,107,58,0.08)] p-4">
        <div>
          <p className="font-tech text-[0.62rem] uppercase tracking-[0.12em] text-[#FFAD87]">
            Consequential confirmation
          </p>
          <p className="mt-0.5 text-xs text-[#F3EEE6]">
            “This uses 1 of your 2 discoveries. Next one opens after 12 months.”
          </p>
        </div>

        <button
          type="button"
          onPointerDown={onStartHold}
          onPointerUp={onStopHold}
          onPointerLeave={onStopHold}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onStartHold();
            }
          }}
          className="relative min-h-[42px] overflow-hidden rounded-full bg-[#EB6B3A] px-4 py-1.5 text-xs font-semibold text-[#07090F]"
        >
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 bg-[rgba(243,238,230,0.35)]"
            style={{ width: `${holdPct}%` }}
          />
          <span className="relative">
            {holdComplete
              ? '3 matches surfaced · Tap to reset'
              : holding
                ? 'Keep holding…'
                : 'Hold to discover'}
          </span>
        </button>
      </div>

      <div className="space-y-2.5">
        {DISCOVERY_LEADS.map((item, idx) => (
          <motion.div
            key={item.title}
            animate={{ opacity: holdComplete ? 1 : 0.78, y: 0 }}
            transition={{ duration: 0.4, delay: reducedMotion ? 0 : idx * 0.08 }}
            className="rounded-xl border border-[rgba(243,238,230,0.14)] bg-[#080B12] p-3.5 flex items-start justify-between gap-3"
          >
            <div>
              <p className="text-sm font-medium text-[#F3EEE6]">{item.title}</p>
              <p className="mt-0.5 text-xs text-[#A8B1BE]">{item.why}</p>
            </div>
            <span
              aria-hidden="true"
              className="mt-1 h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: item.hue }}
            />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};
