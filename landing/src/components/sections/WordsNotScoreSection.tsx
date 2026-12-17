import React from 'react';
import { motion } from 'framer-motion';

interface WordsNotScoreSectionProps {
  reducedMotion: boolean;
}

export const WordsNotScoreSection: React.FC<WordsNotScoreSectionProps> = ({ reducedMotion }) => {
  return (
    <section
      id="words-not-score"
      aria-labelledby="words-score-heading"
      className="relative z-10 border-t border-[rgba(243,238,230,0.1)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Copy block */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-tech text-[0.75rem] uppercase tracking-[0.18em] text-[#A8B1BE]">
                02 · Your Words, Not a Score
              </p>
              <span className="rounded-full border border-[rgba(52,209,191,0.4)] bg-[rgba(52,209,191,0.1)] px-2.5 py-0.5 font-tech text-[0.62rem] uppercase tracking-[0.12em] text-[#6BE5D7]">
                In the demo
              </span>
            </div>

            <h2
              id="words-score-heading"
              className="font-editorial text-[#F3EEE6]"
              style={{
                fontSize: 'clamp(2.2rem, 4.2vw, 3.55rem)',
                lineHeight: 1.02,
                letterSpacing: '-0.02em',
              }}
            >
              Sliders shift with your mood.{' '}
              <span className="italic text-[#EB6B3A]">Stories hold still.</span>
            </h2>

            <p className="text-[1.02rem] leading-[1.65] text-[#C5CDD8]">
              Fixed questionnaires catch people on different days — the same student can click “4”
              on a quiet Sunday and “2” during midterms. HORIZON treats a tendencies checklist only
              as an opening sketch, then listens to real examples in your own words to build the
              evidence.
            </p>
          </div>

          {/* Split Diagram: Wavering Slider (left) + Quoted Story (right) -> Resolved Shape */}
          <motion.div
            initial={
              reducedMotion
                ? false
                : { opacity: 0, clipPath: 'inset(0 12% 0 0)' }
            }
            whileInView={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: reducedMotion ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.84)] p-6 sm:p-8 space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Left: Fragile self-rating */}
              <div className="rounded-xl border border-[rgba(243,238,230,0.12)] bg-[#080B12] p-5 space-y-4">
                <p className="font-tech text-[0.62rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
                  Slider alone · Ambiguous
                </p>
                <p className="text-sm text-[#F3EEE6]">
                  “Do you prefer strict structure or improvising?”
                </p>
                <div className="space-y-2 pt-1" aria-hidden="true">
                  <div className="flex justify-between font-tech text-[0.62rem] text-[#7C8798]">
                    <span>Monday tired</span>
                    <span>Sunday calm</span>
                  </div>
                  <div className="relative h-2 rounded-full bg-[rgba(243,238,230,0.1)]">
                    <span className="absolute left-[26%] top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full border border-[#EB6B3A] bg-[rgba(235,107,58,0.45)]" />
                    <span className="absolute left-[64%] top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full border border-[#34D1BF] bg-[rgba(52,209,191,0.45)]" />
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#A8B1BE]">
                  A single checkbox flattens “it depends on deadlines vs. weekends” into misleading
                  noise.
                </p>
              </div>

              {/* Right: Grounded reflection */}
              <div className="rounded-xl border border-[rgba(52,209,191,0.3)] bg-[#080B12] p-5 space-y-3">
                <p className="font-tech text-[0.62rem] uppercase tracking-[0.14em] text-[#34D1BF]">
                  Written story · Grounded evidence
                </p>
                <blockquote className="border-l-2 border-[#EB6B3A] pl-3 text-sm italic leading-relaxed text-[#F3EEE6]">
                  “When teammates depend on me, I keep checklists tight — on Saturdays I leave the
                  day completely unplanned.”
                </blockquote>
                <p className="text-xs leading-relaxed text-[#C5CDD8]">
                  Concrete context turns a contradiction into something another student can
                  actually understand.
                </p>
              </div>
            </div>

            {/* Resolved synthesis */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[rgba(234,180,122,0.32)] bg-[rgba(234,180,122,0.06)] px-5 py-3.5">
              <span className="font-tech text-[0.65rem] uppercase tracking-[0.14em] text-[#EAB47A]">
                Resolved clarity
              </span>
              <span className="text-xs sm:text-sm text-[#F3EEE6]">
                Test sketch + spoken nuance → reliable expectations with future collaborators.
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
