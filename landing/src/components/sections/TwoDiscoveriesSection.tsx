import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface TwoDiscoveriesSectionProps {
  reducedMotion: boolean;
}

type CycleStep = 0 | 1 | 2;

export const TwoDiscoveriesSection: React.FC<TwoDiscoveriesSectionProps> = ({ reducedMotion }) => {
  const [usedCount, setUsedCount] = useState<CycleStep>(2);
  const [holdPct, setHoldPct] = useState(0);
  const [holding, setHolding] = useState(false);

  const cycleLabel =
    usedCount === 0
      ? 'Two suns above the horizon · Both opportunities available'
      : usedCount === 1
        ? 'First sun set · One deliberate discovery remaining'
        : 'Both suns below the horizon · Locked for 365 days until next sunrise';

  React.useEffect(() => {
    if (!holding) return;
    if (reducedMotion) {
      setHoldPct(100);
      setUsedCount((c) => (c < 2 ? ((c + 1) as CycleStep) : 0));
      setHolding(false);
      return;
    }
    const start = Date.now();
    const id = window.setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / 850) * 100);
      setHoldPct(pct);
      if (pct >= 100) {
        window.clearInterval(id);
        setHolding(false);
        setHoldPct(0);
        setUsedCount((c) => (c < 2 ? ((c + 1) as CycleStep) : 0));
      }
    }, 20);
    return () => window.clearInterval(id);
  }, [holding, reducedMotion]);

  return (
    <section
      id="two-discoveries"
      aria-labelledby="scarcity-heading"
      className="relative z-10 border-t border-[rgba(243,238,230,0.1)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Editorial framing */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-tech text-[0.75rem] uppercase tracking-[0.18em] text-[#A8B1BE]">
                10 · Pacing &amp; Restraint
              </span>
              <span className="rounded-full border border-[rgba(243,238,230,0.22)] px-3 py-0.5 font-tech text-[0.65rem] uppercase tracking-[0.12em] text-[#EAB47A]">
                Planned yearly rule · Reset button in demo
              </span>
            </div>

            <h2
              id="scarcity-heading"
              className="font-editorial text-[#F3EEE6]"
              style={{
                fontSize: 'clamp(2.25rem, 4.4vw, 3.6rem)',
                lineHeight: 1.02,
                letterSpacing: '-0.02em',
              }}
            >
              Two chances a year,{' '}
              <span className="italic text-[#FF8552]">so each one matters.</span>
            </h2>

            <p className="text-[1.03rem] leading-[1.65] text-[#C5CDD8]">
              Infinite browsing turns real people into disposable cards. In the planned product,
              each student gets two discovery moments per year before the window rests for 12
              months — and before spending one, you press and hold to confirm so nothing happens
              by accident. In the sandbox demo, a reset button lets you replay both suns anytime.
            </p>

            {/* Step controls + Hold-to-confirm gesture preview */}
            <div className="pt-2 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onPointerDown={() => setHolding(true)}
                  onPointerUp={() => {
                    setHolding(false);
                    setHoldPct(0);
                  }}
                  onPointerLeave={() => {
                    setHolding(false);
                    setHoldPct(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setUsedCount((c) => (c < 2 ? ((c + 1) as CycleStep) : 0));
                    }
                  }}
                  className="relative min-h-[44px] overflow-hidden rounded-full bg-[#EB6B3A] px-5 py-2 text-xs sm:text-sm font-semibold text-[#07090F]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 bg-[rgba(243,238,230,0.35)]"
                    style={{ width: `${holdPct}%` }}
                  />
                  <span className="relative">
                    {holding
                      ? 'Keep holding…'
                      : usedCount < 2
                        ? 'Hold to preview spending 1 sun'
                        : 'Hold to preview demo reset'}
                  </span>
                </button>

                <span className="font-tech text-xs text-[#D5DBE4]">
                  {usedCount} of 2 used
                </span>
              </div>

              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Preview discovery cycle">
                {[
                  { step: 0 as CycleStep, label: 'Start of year (0 used)' },
                  { step: 1 as CycleStep, label: 'After 1st discovery' },
                  { step: 2 as CycleStep, label: 'After 2nd · 1-year rest' },
                ].map((opt) => (
                  <button
                    key={opt.step}
                    type="button"
                    role="radio"
                    aria-checked={usedCount === opt.step}
                    onClick={() => setUsedCount(opt.step)}
                    className={`min-h-[42px] rounded-full border px-3.5 py-1.5 text-xs sm:text-sm transition-colors ${
                      usedCount === opt.step
                        ? 'border-[#FF8552] bg-[rgba(235,107,58,0.14)] text-[#F3EEE6]'
                        : 'border-[rgba(243,238,230,0.18)] text-[#A8B1BE] hover:text-[#F3EEE6]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Astronomical Horizon Two-Suns Visualizer */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(10,14,22,0.82)] p-6 sm:p-8">
              <svg
                role="img"
                aria-label={cycleLabel}
                viewBox="0 0 600 296"
                className="w-full h-auto overflow-visible"
              >
                <defs>
                  <linearGradient id="hznLineGrad" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0%" stopColor="rgba(243,238,230,0.06)" />
                    <stop offset="35%" stopColor="rgba(235,107,58,0.6)" />
                    <stop offset="65%" stopColor="rgba(52,209,191,0.5)" />
                    <stop offset="100%" stopColor="rgba(243,238,230,0.06)" />
                  </linearGradient>
                  <clipPath id="aboveHorizon">
                    <rect x="0" y="0" width="600" height="170" />
                  </clipPath>
                  <clipPath id="belowHorizon">
                    <rect x="0" y="170" width="600" height="110" />
                  </clipPath>
                </defs>

                {/* Year-long orbital return arc beneath horizon when locked */}
                <path
                  d="M 110 170 A 190 92 0 0 0 490 170"
                  fill="none"
                  stroke="rgba(243,238,230,0.1)"
                  strokeWidth="1.2"
                  strokeDasharray="3 6"
                />
                <motion.path
                  d="M 110 170 A 190 92 0 0 0 490 170"
                  fill="none"
                  stroke="#EAB47A"
                  strokeWidth="1.8"
                  strokeDasharray="480"
                  initial={false}
                  animate={{ strokeDashoffset: usedCount === 2 ? 0 : 480 }}
                  transition={{ duration: reducedMotion ? 0 : 1.0, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Horizon meridian hairline */}
                <line x1="30" y1="170" x2="570" y2="170" stroke="url(#hznLineGrad)" strokeWidth="1.5" />

                {/* Sun 1 (Ember) */}
                <motion.g
                  animate={{ y: usedCount >= 1 ? 34 : -24 }}
                  transition={{ duration: reducedMotion ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
                >
                  <circle
                    cx="205"
                    cy="152"
                    r="23"
                    fill={usedCount >= 1 ? 'rgba(235,107,58,0.18)' : 'rgba(235,107,58,0.88)'}
                    stroke="#EB6B3A"
                    strokeWidth="1.4"
                  />
                  <circle
                    cx="205"
                    cy="152"
                    r="36"
                    fill="none"
                    stroke="rgba(235,107,58,0.28)"
                    strokeWidth="1"
                  />
                </motion.g>

                {/* Sun 2 (Teal-dawn) */}
                <motion.g
                  animate={{ y: usedCount >= 2 ? 34 : -24 }}
                  transition={{ duration: reducedMotion ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
                >
                  <circle
                    cx="395"
                    cy="152"
                    r="23"
                    fill={usedCount >= 2 ? 'rgba(52,209,191,0.14)' : 'rgba(52,209,191,0.85)'}
                    stroke="#34D1BF"
                    strokeWidth="1.4"
                  />
                  <circle
                    cx="395"
                    cy="152"
                    r="36"
                    fill="none"
                    stroke="rgba(52,209,191,0.26)"
                    strokeWidth="1"
                  />
                </motion.g>

                {/* Subtle axis labels inside SVG */}
                <text
                  x="205"
                  y="92"
                  textAnchor="middle"
                  fill="#A8B1BE"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  DISCOVERY 01
                </text>
                <text
                  x="395"
                  y="92"
                  textAnchor="middle"
                  fill="#A8B1BE"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  DISCOVERY 02
                </text>
                <text
                  x="300"
                  y="278"
                  textAnchor="middle"
                  fill={usedCount === 2 ? '#EAB47A' : '#9DA7B7'}
                  fontSize="11.5"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {usedCount === 2
                    ? 'NEXT SUNRISE · +365 DAYS (ANNUAL ARC LOCKED)'
                    : 'ANNUAL CYCLE · INTENDED SCARCITY'}
                </text>
              </svg>

              <p className="mt-4 border-t border-[rgba(243,238,230,0.1)] pt-4 font-tech text-xs text-[#C5CDD8]">
                {cycleLabel}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
