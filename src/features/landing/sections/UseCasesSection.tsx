import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface UseCasesSectionProps {
  reducedMotion: boolean;
}

export const UseCasesSection: React.FC<UseCasesSectionProps> = ({ reducedMotion }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.16 }
    );
    io.observe(sectionRef.current);
    return () => io.disconnect();
  }, [reducedMotion]);

  const active = inView || reducedMotion;

  return (
    <section
      id="use-cases"
      ref={sectionRef}
      aria-labelledby="use-cases-heading"
      className="relative z-10 border-t border-[rgba(243,238,230,0.1)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-[44rem] mb-14">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-tech text-[0.75rem] uppercase tracking-[0.18em] text-[#A8B1BE]">
              11 · Four Reasons to Connect
            </p>
            <span className="rounded-full border border-[rgba(52,209,191,0.4)] bg-[rgba(52,209,191,0.1)] px-2.5 py-0.5 font-tech text-[0.62rem] uppercase tracking-[0.12em] text-[#6BE5D7]">
              In the demo
            </span>
          </div>
          <h2
            id="use-cases-heading"
            className="font-editorial mt-4 text-[#F3EEE6]"
            style={{
              fontSize: 'clamp(2.25rem, 4.4vw, 3.6rem)',
              lineHeight: 1.02,
              letterSpacing: '-0.02em',
            }}
          >
            One compatibility engine.{' '}
            <span className="italic text-[#34D1BF]">Four deliberate modes.</span>
          </h2>
        </div>

        {/* Deliberately varied editorial grid — no uniform card triplet */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-10">
          {/* 1. Friends — wide open editorial composition */}
          <article className="lg:col-span-7 border-t border-[rgba(243,238,230,0.16)] pt-6 flex flex-col sm:flex-row gap-6 sm:items-start">
            <svg
              aria-hidden="true"
              width="88"
              height="68"
              viewBox="0 0 88 68"
              className="shrink-0"
            >
              <motion.path
                d="M6 48 C 28 48, 36 18, 60 18 C 72 18, 80 28, 84 34"
                fill="none"
                stroke="#EB6B3A"
                strokeWidth="1.5"
                strokeDasharray="130"
                initial={false}
                animate={{ strokeDashoffset: active ? 0 : 130 }}
                transition={{ duration: reducedMotion ? 0 : 1.1, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.path
                d="M6 18 C 30 18, 38 46, 62 46 C 74 46, 80 38, 84 34"
                fill="none"
                stroke="#34D1BF"
                strokeWidth="1.5"
                strokeDasharray="130"
                initial={false}
                animate={{ strokeDashoffset: active ? 0 : 130 }}
                transition={{
                  duration: reducedMotion ? 0 : 1.1,
                  delay: reducedMotion ? 0 : 0.15,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            </svg>
            <div>
              <span className="font-tech text-xs text-[#FF8552]">01 · Mode</span>
              <h3 className="font-editorial mt-1 text-3xl text-[#F3EEE6]">Friends</h3>
              <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-[#C5CDD8]">
                Weighted toward shared temperament, coping honesty, and low-friction communication so
                unhurried campus friendships don’t stall on awkward small talk.
              </p>
            </div>
          </article>

          {/* 2. Study partners — compact offset right rail */}
          <article className="lg:col-span-5 lg:mt-14 border-t border-[rgba(243,238,230,0.16)] pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-tech text-xs text-[#34D1BF]">02 · Mode</span>
              <svg aria-hidden="true" width="92" height="32" viewBox="0 0 92 32">
                <motion.path
                  d="M4 16 Q 16 2, 28 16 T 52 16 T 76 16 T 88 16"
                  fill="none"
                  stroke="#34D1BF"
                  strokeWidth="1.4"
                  strokeDasharray="110"
                  initial={false}
                  animate={{ strokeDashoffset: active ? 0 : 110 }}
                  transition={{ duration: reducedMotion ? 0 : 1.0, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
            </div>
            <h3 className="font-editorial text-3xl text-[#F3EEE6]">Study partners</h3>
            <p className="text-sm leading-relaxed text-[#C5CDD8]">
              Prioritizes matching study cadence, overlapping campus hours, and complementary
              focus habits — steady accountability without social pressure.
            </p>
          </article>

          {/* 3. Project collaborators — architectural lower left contrast */}
          <article className="lg:col-span-5 border-t border-[rgba(243,238,230,0.16)] pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-tech text-xs text-[#EAB47A]">03 · Mode</span>
              <svg aria-hidden="true" width="76" height="44" viewBox="0 0 76 44">
                <motion.polygon
                  points="14,6 30,6 36,22 30,38 14,38 8,22"
                  fill="none"
                  stroke="#EB6B3A"
                  strokeWidth="1.4"
                  strokeDasharray="120"
                  initial={false}
                  animate={{ strokeDashoffset: active ? 0 : 120 }}
                  transition={{ duration: reducedMotion ? 0 : 1.05, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.path
                  d="M40 8 A 14 14 0 0 1 40 36 A 14 14 0 0 1 40 8"
                  fill="none"
                  stroke="#34D1BF"
                  strokeWidth="1.4"
                  strokeDasharray="100"
                  initial={false}
                  animate={{ strokeDashoffset: active ? 0 : 100 }}
                  transition={{
                    duration: reducedMotion ? 0 : 1.05,
                    delay: reducedMotion ? 0 : 0.14,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              </svg>
            </div>
            <h3 className="font-editorial text-3xl text-[#F3EEE6]">Project collaborators</h3>
            <p className="text-sm leading-relaxed text-[#C5CDD8]">
              Looks specifically for complementary skills offered vs. needed, decision polarity
              (systematic planning meeting fluid ideation), and direct conflict resolution.
            </p>
          </article>

          {/* 4. Deep-conversation people — stepped horizontal spanning band */}
          <article className="lg:col-span-7 border-t border-[rgba(243,238,230,0.16)] pt-6 flex flex-col sm:flex-row-reverse sm:items-center justify-between gap-6">
            <svg
              aria-hidden="true"
              width="124"
              height="68"
              viewBox="0 0 124 68"
              className="shrink-0"
            >
              {[12, 22, 32].map((r, i) => (
                <motion.circle
                  key={r}
                  cx="34"
                  cy="34"
                  r={r}
                  fill="none"
                  stroke="rgba(235,107,58,0.58)"
                  strokeWidth="1.1"
                  initial={false}
                  animate={{ opacity: active ? 1 : 0.15 }}
                  transition={{ duration: 0.7, delay: reducedMotion ? 0 : i * 0.14 }}
                />
              ))}
              {[12, 22, 32].map((r, i) => (
                <motion.circle
                  key={`b-${r}`}
                  cx="90"
                  cy="34"
                  r={r}
                  fill="none"
                  stroke="rgba(52,209,191,0.55)"
                  strokeWidth="1.1"
                  initial={false}
                  animate={{ opacity: active ? 1 : 0.15 }}
                  transition={{ duration: 0.7, delay: reducedMotion ? 0 : 0.12 + i * 0.14 }}
                />
              ))}
            </svg>
            <div>
              <span className="font-tech text-xs text-[#F3EEE6]">04 · Mode</span>
              <h3 className="font-editorial mt-1 text-3xl text-[#F3EEE6]">
                Deep-conversation people
              </h3>
              <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-[#C5CDD8]">
                Matches philosophical curiosity, intellectual humility, and a preference for slower,
                substance-heavy exchanges across unfamiliar departments.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
