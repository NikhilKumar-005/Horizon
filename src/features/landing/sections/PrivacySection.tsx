import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface PrivacySectionProps {
  reducedMotion: boolean;
}

const DEMO_CONTROLS = [
  {
    title: 'Per-item visibility toggles',
    detail:
      'Every note and stance defaults to “Used for matching only” — nothing is quoted verbatim unless you flip it to “Can be quoted to a match.”',
  },
  {
    title: 'Edit, remove, or dispute anytime',
    detail:
      'Revise any extracted reflection card, delete it completely, or tell the Guide when its wording missed your nuance.',
  },
  {
    title: 'Skippable and opt-out topics',
    detail:
      'Every topic after the brief starter sketch is skippable without penalty, and sensitive topics are never pushed.',
  },
  {
    title: 'Confirmations on key actions',
    detail:
      'Quoting an answer, removing notes, leaving a draft, resetting the sandbox, opening chat, and spending a discovery sun all confirm plainly first.',
  },
];

const STRUCTURAL_GUARDS = [
  'No photo field anywhere in profiles',
  'No appearance-based matching',
  'Zero gender field in data models or matching',
  'Zero numeric percentages or compatibility ranks exposed',
];

const PLANNED_PRIVACY = [
  'University email sign-in & institutional domain verification',
  'Encrypted persistent storage with permanent account & data deletion',
  'Documented data retention policy before real student cohorts launch',
];

export const PrivacySection: React.FC<PrivacySectionProps> = ({ reducedMotion }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) {
      setDrawn(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(sectionRef.current);
    return () => io.disconnect();
  }, [reducedMotion]);

  return (
    <section
      id="privacy"
      ref={sectionRef}
      aria-labelledby="privacy-heading"
      className="relative z-10 border-t border-[rgba(243,238,230,0.1)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-tech text-[0.75rem] uppercase tracking-[0.18em] text-[#A8B1BE]">
                12 · Privacy &amp; Control
              </p>
              <span className="rounded-full border border-[rgba(52,209,191,0.4)] bg-[rgba(52,209,191,0.1)] px-2.5 py-0.5 font-tech text-[0.62rem] uppercase tracking-[0.12em] text-[#6BE5D7]">
                Controls live in the demo
              </span>
            </div>

            <h2
              id="privacy-heading"
              className="font-editorial text-[#F3EEE6]"
              style={{
                fontSize: 'clamp(2.25rem, 4.3vw, 3.6rem)',
                lineHeight: 1.02,
                letterSpacing: '-0.02em',
              }}
            >
              Built so a quiet student can say{' '}
              <span className="italic text-[#FF8552]">“prefer not to say.”</span>
            </h2>

            <p className="text-[1.02rem] leading-[1.65] text-[#C5CDD8]">
              Nothing you enter in the demo is saved. Everything stays inside your current browser
              session and resets automatically when idle or switched.
            </p>
          </div>

          <ul className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
            {DEMO_CONTROLS.map((item, idx) => (
              <li
                key={item.title}
                className="flex items-start gap-3.5 border-t border-[rgba(243,238,230,0.12)] pt-5"
              >
                <svg
                  aria-hidden="true"
                  width="22"
                  height="22"
                  viewBox="0 0 22 22"
                  className="mt-0.5 shrink-0"
                >
                  <circle
                    cx="11"
                    cy="11"
                    r="9.5"
                    fill="none"
                    stroke="rgba(52,209,191,0.3)"
                    strokeWidth="1.2"
                  />
                  <motion.path
                    d="M6.8 11.4l2.7 2.8 5.8-6.1"
                    fill="none"
                    stroke="#34D1BF"
                    strokeWidth="1.65"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="24"
                    initial={false}
                    animate={{ strokeDashoffset: drawn || reducedMotion ? 0 : 24 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.6,
                      delay: reducedMotion ? 0 : idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                </svg>
                <div>
                  <h3 className="text-[0.98rem] font-medium text-[#F3EEE6]">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#A8B1BE]">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom split: Structural Engine Choices vs Planned Production Privacy */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[rgba(243,238,230,0.1)] pt-8">
          <div className="rounded-2xl border border-[rgba(52,209,191,0.28)] bg-[rgba(12,16,25,0.8)] p-6 space-y-3">
            <span className="inline-block rounded-full border border-[rgba(52,209,191,0.4)] bg-[rgba(52,209,191,0.1)] px-2.5 py-0.5 font-tech text-[0.62rem] uppercase tracking-[0.12em] text-[#6BE5D7]">
              In the demo · Structural choices
            </span>
            <ul className="space-y-2 text-sm text-[#C5CDD8]">
              {STRUCTURAL_GUARDS.map((g) => (
                <li key={g} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#34D1BF] shrink-0" />
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[rgba(234,180,122,0.3)] bg-[rgba(12,16,25,0.8)] p-6 space-y-3">
            <span className="inline-block rounded-full border border-[rgba(234,180,122,0.42)] bg-[rgba(234,180,122,0.08)] px-2.5 py-0.5 font-tech text-[0.62rem] uppercase tracking-[0.12em] text-[#EAB47A]">
              Planned for production
            </span>
            <ul className="space-y-2 text-sm text-[#C5CDD8]">
              {PLANNED_PRIVACY.map((p) => (
                <li key={p} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#EAB47A] shrink-0" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
