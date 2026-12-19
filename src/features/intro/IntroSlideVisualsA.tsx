import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { OrbAvatar } from '@/components/ui/OrbAvatar';
import { LOGIN_PERSONA_PROFILES } from '@/data/students/loginPersonas';
import type { OrbSignature } from '@/types/horizon';

interface SlideVisualProps {
  active: boolean;
  reducedMotion: boolean;
}

const HORIZON_FIELD_ORBS: { label: string; sig: OrbSignature; yOffset: number }[] = [
  { label: 'CS · Research', sig: { warmHex: '#EB6B3A', coolHex: '#34D1BF', facetedness: 0.9, energy: 0.35 }, yOffset: -10 },
  { label: 'Design', sig: { warmHex: '#FF8552', coolHex: '#6FB8B0', facetedness: 0.18, energy: 0.85 }, yOffset: 8 },
  { label: 'Psych & Lit', sig: { warmHex: '#E88F6B', coolHex: '#34D1BF', facetedness: 0.45, energy: 0.38 }, yOffset: -6 },
  { label: 'Mech Eng', sig: { warmHex: '#D97B48', coolHex: '#4FA9A2', facetedness: 0.78, energy: 0.46 }, yOffset: 10 },
  { label: 'Econ', sig: { warmHex: '#FF7A45', coolHex: '#52BFB5', facetedness: 0.54, energy: 0.92 }, yOffset: -8 },
];

export const IntroSlide1Visual: React.FC<SlideVisualProps> = ({ active, reducedMotion }) => {
  const animate = active && !reducedMotion;

  return (
    <div className="rounded-3xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.82)] p-5 sm:p-7 space-y-5 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border border-[rgba(234,180,122,0.45)] bg-[rgba(234,180,122,0.12)] px-3 py-1 font-tech text-[0.65rem] uppercase tracking-[0.14em] text-[#EAB47A]">
          Fictional students
        </span>
        <span className="font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#A8B1BE]">
          Horizon Demo University
        </span>
      </div>

      {/* Field of abstract orbs balanced across an illuminated horizon line */}
      <div className="relative py-8 sm:py-10 flex items-center justify-between gap-2 sm:gap-4 px-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-gradient-to-r from-transparent via-[rgba(235,107,58,0.55)] to-transparent"
        />
        {HORIZON_FIELD_ORBS.map((node, idx) => (
          <motion.div
            key={node.label}
            initial={false}
            animate={
              animate
                ? {
                    y: [node.yOffset, node.yOffset - 7, node.yOffset],
                    opacity: 1,
                  }
                : { y: node.yOffset, opacity: 1 }
            }
            transition={{
              duration: 4.2 + idx * 0.4,
              repeat: animate ? Infinity : 0,
              ease: 'easeInOut',
            }}
            className="relative z-10 flex flex-col items-center gap-2"
          >
            <OrbAvatar signature={node.sig} size={46} />
            <span className="hidden sm:inline font-tech text-[0.58rem] uppercase tracking-[0.08em] text-[#A8B1BE]">
              {node.label}
            </span>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 border-t border-[rgba(243,238,230,0.1)] pt-4 text-center">
        {[
          { k: 'Photos', v: 'None' },
          { k: 'Database', v: 'Nothing saved' },
          { k: 'Session', v: 'Resets cleanly' },
        ].map((item) => (
          <div key={item.k} className="rounded-xl bg-[#080B12] px-2.5 py-2">
            <p className="font-tech text-[0.56rem] uppercase tracking-[0.1em] text-[#7C8798]">
              {item.k}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#F3EEE6]">{item.v}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const IntroSlide2Visual: React.FC<SlideVisualProps> = ({ active, reducedMotion }) => {
  return (
    <div className="rounded-3xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.82)] p-4 sm:p-6 space-y-3.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {LOGIN_PERSONA_PROFILES.map((p, idx) => {
          const isSam = p.id === 'sam';
          return (
            <motion.div
              key={p.id}
              initial={reducedMotion ? false : { opacity: 0, x: idx % 2 === 0 ? -10 : 10 }}
              animate={active ? { opacity: 1, x: 0 } : { opacity: 0.9, x: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.48,
                delay: reducedMotion ? 0 : idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`flex items-start gap-3 rounded-2xl border p-3 ${
                isSam
                  ? 'border-[rgba(234,180,122,0.45)] bg-[rgba(234,180,122,0.08)]'
                  : 'border-[rgba(243,238,230,0.1)] bg-[#080B12]'
              }`}
            >
              <OrbAvatar signature={p.orbSignature} size={40} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-editorial text-lg leading-none text-[#F3EEE6]">
                    {p.displayName}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full"
                    style={{
                      background: `linear-gradient(135deg, ${p.orbSignature.warmHex}, ${p.orbSignature.coolHex})`,
                    }}
                  />
                  {isSam && (
                    <span className="rounded-full border border-[rgba(234,180,122,0.48)] px-1.5 py-0.5 font-tech text-[0.52rem] uppercase text-[#EAB47A]">
                      Sketch only
                    </span>
                  )}
                </div>
                <p className="font-tech text-[0.58rem] text-[#34D1BF] truncate mt-0.5">
                  {p.program}
                </p>
                <p className="text-[0.7rem] leading-snug text-[#C5CDD8] mt-1 line-clamp-2">
                  {p.personaTagline}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[rgba(52,209,191,0.34)] bg-[rgba(52,209,191,0.07)] px-4 py-2.5">
        <span className="text-xs font-medium text-[#F3EEE6]">
          + Build your own in 60 seconds
        </span>
        <span className="font-tech text-[0.6rem] uppercase tracking-[0.12em] text-[#6BE5D7]">
          3-Act Path
        </span>
      </div>
    </div>
  );
};

export const IntroSlide3Visual: React.FC<SlideVisualProps> = ({ active, reducedMotion }) => {
  const [beat, setBeat] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    if (!active || reducedMotion) return;
    const id = window.setInterval(() => {
      setBeat((b) => ((b + 1) % 3) as 0 | 1 | 2);
    }, 2600);
    return () => window.clearInterval(id);
  }, [active, reducedMotion]);

  return (
    <div className="rounded-3xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.82)] p-5 sm:p-6 space-y-3.5">
      {/* Act 1: Sketch spectrum bar + Not quite */}
      <div
        className={`rounded-2xl border p-3.5 transition-colors ${
          beat === 0 || reducedMotion
            ? 'border-[rgba(235,107,58,0.45)] bg-[rgba(235,107,58,0.07)]'
            : 'border-[rgba(243,238,230,0.1)] bg-[#080B12]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-tech text-[0.6rem] uppercase tracking-[0.12em] text-[#FFAD87]">
            01 · The Sketch
          </span>
          <span className="rounded-full border border-[#FF8552] bg-[rgba(235,107,58,0.18)] px-2 py-0.5 font-tech text-[0.54rem] uppercase text-[#FFAD87]">
            Not quite
          </span>
        </div>
        <div aria-hidden="true" className="relative mt-2.5 h-2 rounded-full bg-[rgba(243,238,230,0.08)]">
          <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-[rgba(243,238,230,0.28)]" />
          <div className="absolute left-1/2 top-0 bottom-0 w-[32%] rounded-full bg-[#EB6B3A]" />
        </div>
      </div>

      {/* Act 2: Guide quote + extracted evidence card */}
      <div
        className={`rounded-2xl border p-3.5 transition-colors ${
          beat === 1 || reducedMotion
            ? 'border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.07)]'
            : 'border-[rgba(243,238,230,0.1)] bg-[#080B12]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-tech text-[0.6rem] uppercase tracking-[0.12em] text-[#6BE5D7]">
            02 · The Guide → Evidence card
          </span>
          <span className="font-tech text-[0.54rem] text-[#A8B1BE]">Your quote saved</span>
        </div>
        <blockquote className="mt-2 border-l-2 border-[#34D1BF] pl-2.5 text-xs italic text-[#E3E7EE]">
          “I plan deadlines tightly, though with weekends I stay open-ended.”
        </blockquote>
      </div>

      {/* Act 3: Review & explicit consent toggle */}
      <div
        className={`rounded-2xl border p-3.5 transition-colors ${
          beat === 2 || reducedMotion
            ? 'border-[rgba(234,180,122,0.48)] bg-[rgba(234,180,122,0.07)]'
            : 'border-[rgba(243,238,230,0.1)] bg-[#080B12]'
        }`}
      >
        <p className="font-tech text-[0.6rem] uppercase tracking-[0.12em] text-[#EAB47A] mb-2">
          03 · Review &amp; Consent
        </p>
        <div className="grid grid-cols-2 gap-2 text-[0.68rem]">
          <span className="rounded-xl border border-[#34D1BF] bg-[rgba(52,209,191,0.14)] px-2.5 py-1.5 text-[#F3EEE6] truncate">
            ● Matching only
          </span>
          <span className="rounded-xl border border-[rgba(243,238,230,0.16)] px-2.5 py-1.5 text-[#A8B1BE] truncate">
            ○ Can be quoted
          </span>
        </div>
      </div>
    </div>
  );
};
