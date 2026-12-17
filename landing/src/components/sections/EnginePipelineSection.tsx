import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface EnginePipelineSectionProps {
  reducedMotion: boolean;
}

const SIX_STAGES = [
  {
    num: '01',
    name: 'Basic constraints',
    desc: 'Campus boundary, opted-in connection modes, and interaction boundaries.',
  },
  {
    num: '02',
    name: 'Shared ground',
    desc: 'Specific overlapping curiosities and study rhythms — never outweighing deeper fit.',
  },
  {
    num: '03',
    name: 'Philosophical alignment',
    desc: 'Compares the reasoning behind Agree / Mixed / Disagree stances, not just votes.',
  },
  {
    num: '04',
    name: 'Complementary dynamics',
    desc: 'Strength-to-growth bridges, coping pace balance, and curious differences.',
  },
  {
    num: '05',
    name: 'Mode practical fit',
    desc: 'Overlapping campus windows and shared expectations for friend, study, project, or dialogue.',
  },
  {
    num: '06',
    name: 'Confidence & evidence',
    desc: 'Measures reflection depth; pauses honestly when too little is known.',
  },
];

export const EnginePipelineSection: React.FC<EnginePipelineSectionProps> = ({ reducedMotion }) => {
  const [insufficientPreview, setInsufficientPreview] = useState(false);
  const [contrastMode, setContrastMode] = useState<'shallow' | 'complementary'>('complementary');

  return (
    <section
      id="engine"
      aria-labelledby="engine-heading"
      className="relative z-10 border-t border-[rgba(243,238,230,0.1)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-tech text-[0.75rem] uppercase tracking-[0.18em] text-[#A8B1BE]">
                05 · The Six-Stage Engine
              </p>
              <span className="rounded-full border border-[rgba(52,209,191,0.4)] bg-[rgba(52,209,191,0.1)] px-2.5 py-0.5 font-tech text-[0.62rem] uppercase tracking-[0.12em] text-[#6BE5D7]">
                In the demo
              </span>
            </div>
            <h2
              id="engine-heading"
              className="font-editorial mt-4 text-[#F3EEE6]"
              style={{
                fontSize: 'clamp(2.25rem, 4.3vw, 3.6rem)',
                lineHeight: 1.02,
                letterSpacing: '-0.02em',
              }}
            >
              Six honest gates.{' '}
              <span className="italic text-[#34D1BF]">Zero percentages.</span>
            </h2>
          </div>

          <p className="max-w-[40ch] text-sm leading-relaxed text-[#C5CDD8]">
            Scores exist strictly internally for ordering up to three introductions. Students never
            see compatibility percentages, rankings, or confidence numbers.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: 6 animated stages + evidence safeguard toggle */}
          <div className="lg:col-span-7 rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.84)] p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(243,238,230,0.1)] pb-4">
              <span className="font-tech text-xs uppercase tracking-[0.14em] text-[#EAB47A]">
                Pipeline trace
              </span>
              <button
                type="button"
                onClick={() => setInsufficientPreview((v) => !v)}
                className="min-h-[38px] rounded-full border border-[rgba(243,238,230,0.2)] px-4 py-1 text-xs text-[#F3EEE6] hover:border-[#FF8552] transition-colors"
              >
                State: {insufficientPreview ? 'Thin profile (Sam)' : 'Rich reflections (Aarav)'}
              </button>
            </div>

            <div className="space-y-2.5">
              {SIX_STAGES.map((stage, idx) => {
                const blockedAtConf = insufficientPreview && idx > 0;
                const highlight = !insufficientPreview || idx === 5;
                return (
                  <motion.div
                    key={stage.num}
                    initial={reducedMotion ? false : { opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.4,
                      delay: reducedMotion ? 0 : idx * 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border px-4 py-3 transition-colors ${
                      highlight && !blockedAtConf
                        ? 'border-[rgba(52,209,191,0.3)] bg-[rgba(52,209,191,0.05)]'
                        : idx === 5 && insufficientPreview
                          ? 'border-[rgba(235,107,58,0.45)] bg-[rgba(235,107,58,0.09)]'
                          : 'border-[rgba(243,238,230,0.08)] bg-[rgba(243,238,230,0.02)]'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium text-[#F3EEE6]">
                        <span className="font-tech mr-2 text-xs text-[#7C8798]">{stage.num}</span>
                        {stage.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#A8B1BE]">{stage.desc}</p>
                    </div>
                    <span
                      className={`font-tech shrink-0 text-[0.68rem] uppercase tracking-[0.1em] ${
                        idx === 5 && insufficientPreview
                          ? 'text-[#FFAD87]'
                          : !blockedAtConf
                            ? 'text-[#6BE5D7]'
                            : 'text-[#7C8798]'
                      }`}
                    >
                      {idx === 5 && insufficientPreview
                        ? 'Not enough evidence'
                        : blockedAtConf
                          ? 'Paused honestly'
                          : idx === 0
                            ? 'Passed'
                            : 'Solid signal'}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            {insufficientPreview && (
              <div
                role="status"
                className="rounded-xl border border-[rgba(234,180,122,0.4)] bg-[rgba(234,180,122,0.08)] p-4 text-xs leading-relaxed text-[#F3EEE6]"
              >
                <strong className="font-medium text-[#EAB47A]">
                  “We need to know you a little better”
                </strong>{' '}
                — when only a baseline sketch exists, HORIZON withholds matches instead of guessing.
              </div>
            )}
          </div>

          {/* Right: Two Core Reasoning Callouts */}
          <div className="lg:col-span-5 space-y-6">
            <article className="rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.84)] p-6 space-y-4">
              <p className="font-tech text-[0.65rem] uppercase tracking-[0.15em] text-[#FF8552]">
                Principle · Why reasoning beats voting
              </p>
              <h3 className="font-editorial text-2xl text-[#F3EEE6]">
                Agreement isn’t enough: we compare the reasons behind your answers.
              </h3>

              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Compare reasoning patterns">
                <button
                  type="button"
                  role="radio"
                  aria-checked={contrastMode === 'shallow'}
                  onClick={() => setContrastMode('shallow')}
                  className={`min-h-[36px] rounded-full border px-3 py-1 text-xs transition-colors ${
                    contrastMode === 'shallow'
                      ? 'border-[#EB6B3A] bg-[rgba(235,107,58,0.16)] text-[#F3EEE6]'
                      : 'border-[rgba(243,238,230,0.16)] text-[#A8B1BE]'
                  }`}
                >
                  Same answer · Shallow
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={contrastMode === 'complementary'}
                  onClick={() => setContrastMode('complementary')}
                  className={`min-h-[36px] rounded-full border px-3 py-1 text-xs transition-colors ${
                    contrastMode === 'complementary'
                      ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.16)] text-[#F3EEE6]'
                      : 'border-[rgba(243,238,230,0.16)] text-[#A8B1BE]'
                  }`}
                >
                  Opposite views · Complementary
                </button>
              </div>

              <AnimatePresence mode="wait">
                {contrastMode === 'shallow' ? (
                  <motion.div
                    key="shallow"
                    initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.25 }}
                    className="rounded-xl border border-[rgba(235,107,58,0.3)] bg-[#080B12] p-4 space-y-2 text-xs"
                  >
                    <p className="font-tech text-[0.6rem] uppercase text-[#FFAD87]">
                      Both voted “Agree” on “Plans are for following.”
                    </p>
                    <p className="text-[#C5CDD8]">
                      Person A: “I feel anxious if anything changes.” vs. Person B: “Because rules
                      prevent slacking.”
                    </p>
                    <p className="text-[#F3EEE6] font-medium">
                      Result: Shallow alignment — never rewarded just for clicking the same button.
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="comp"
                    initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.25 }}
                    className="rounded-xl border border-[rgba(52,209,191,0.3)] bg-[#080B12] p-4 space-y-2 text-xs"
                  >
                    <p className="font-tech text-[0.6rem] uppercase text-[#6BE5D7]">
                      Agree vs. Disagree with shared curiosity
                    </p>
                    <p className="text-[#C5CDD8]">
                      Person A (Agree): “Structure frees creative teams.” vs. Person B (Disagree):
                      “Looser iterations uncover surprises if trust is high.”
                    </p>
                    <p className="text-[#F3EEE6] font-medium">
                      Result: Surfacing a complementary dynamic worth exploring together.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </article>

            <article className="rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.84)] p-6 space-y-2.5">
              <p className="font-tech text-[0.65rem] uppercase tracking-[0.15em] text-[#34D1BF]">
                Principle · No guesswork
              </p>
              <h3 className="font-editorial text-2xl text-[#F3EEE6]">
                Not enough evidence? HORIZON says so instead of guessing.
              </h3>
              <p className="text-sm leading-relaxed text-[#C5CDD8]">
                Other platforms still invent fake top picks when a profile is empty. Stage 06
                checks how much you actually shared and asks gently for a few more real stories
                first.
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};
