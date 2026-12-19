import React from 'react';
import { motion } from 'framer-motion';

interface HorizonActProgressProps {
  currentAct: 1 | 2 | 3;
  withinActFraction?: number; // 0..1 within current act
  reducedMotion: boolean;
}

const ACTS: { act: 1 | 2 | 3; label: string; subtitle: string }[] = [
  { act: 1, label: 'Act 1 · Rough sketch', subtitle: 'MBTI-style tendencies' },
  { act: 2, label: 'Act 2 · The Guide', subtitle: 'Conversation & stances' },
  { act: 3, label: 'Act 3 · Understanding', subtitle: 'Review & consent' },
];

export const HorizonActProgress: React.FC<HorizonActProgressProps> = ({
  currentAct,
  withinActFraction = 0.25,
  reducedMotion,
}) => {
  const clampedFrac = Math.max(0, Math.min(1, withinActFraction));
  const rawProgress = Math.max(0.03, Math.min(0.97, ((currentAct - 1) + clampedFrac) / 3));
  const pct = rawProgress * 100;
  // Smooth arch height: rises cleanly from baseline up toward peak in Act 3
  const risePx = Math.sin(rawProgress * Math.PI * 0.68) * 18;

  return (
    <div className="mb-8 rounded-2xl border border-[rgba(243,238,230,0.1)] bg-[rgba(14,19,29,0.72)] px-4 py-4 sm:px-6">
      {/* Horizon baseline + aspect-true circular rising sun */}
      <div className="relative h-10 mb-3" aria-hidden="true">
        <svg
          viewBox="0 0 600 40"
          className="h-full w-full"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="actHorizonLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#EB6B3A" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#EAB47A" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#34D1BF" stopOpacity="0.75" />
            </linearGradient>
          </defs>

          <line
            x1="0"
            y1="32"
            x2="600"
            y2="32"
            stroke="rgba(243,238,230,0.16)"
            strokeWidth="1"
          />

          <line
            x1="0"
            y1="32"
            x2={Math.round(pct * 6)}
            y2="32"
            stroke="url(#actHorizonLineGrad)"
            strokeWidth="2.2"
          />

          <path
            d="M 12 32 Q 300 4 588 18"
            fill="none"
            stroke="rgba(243,238,230,0.09)"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
        </svg>

        {/* Aspect-true glowing circular sun node */}
        <motion.div
          animate={{
            left: `${pct}%`,
            bottom: `${8 + risePx}px`,
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.65,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="pointer-events-none absolute -translate-x-1/2 translate-y-1/2"
        >
          <span
            className="block h-3.5 w-3.5 rounded-full bg-[#FF8552] ring-2 ring-[rgba(243,238,230,0.85)]"
            style={{
              boxShadow: '0 0 18px 4px rgba(235, 107, 58, 0.65), 0 0 32px 6px rgba(234, 180, 122, 0.25)',
            }}
          />
        </motion.div>
      </div>

      {/* Act milestones */}
      <nav aria-label="Assessment progress">
        <ol className="grid grid-cols-3 gap-2 sm:gap-4">
          {ACTS.map((item) => {
            const active = currentAct === item.act;
            const done = currentAct > item.act;
            return (
              <li
                key={item.act}
                aria-current={active ? 'step' : undefined}
                className={`rounded-xl px-2.5 py-1.5 transition-colors ${
                  active
                    ? 'bg-[rgba(235,107,58,0.12)] border border-[rgba(235,107,58,0.3)]'
                    : done
                      ? 'border border-[rgba(52,209,191,0.22)] bg-[rgba(52,209,191,0.05)]'
                      : 'border border-transparent'
                }`}
              >
                <p
                  className={`font-tech text-[0.64rem] uppercase tracking-[0.12em] ${
                    active ? 'text-[#FFAD87]' : done ? 'text-[#34D1BF]' : 'text-[#7C8798]'
                  }`}
                >
                  {item.label}
                </p>
                <p className="mt-0.5 text-[0.72rem] text-[#C5CDD8] hidden sm:block">
                  {item.subtitle}
                </p>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
};
