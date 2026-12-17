import React from 'react';
import { motion } from 'framer-motion';

interface RealVsSimulatedSectionProps {
  reducedMotion: boolean;
}

const COLUMNS = [
  {
    badge: 'In the demo',
    accent: 'border-[rgba(52,209,191,0.42)] bg-[rgba(52,209,191,0.09)] text-[#6BE5D7]',
    heading: 'Built & running in browser',
    items: [
      'Full 6-stage compatibility engine evaluating profiles locally',
      '3-act Guided onboarding (tendencies sketch, The Guide, Consent review)',
      'Live What-If Lab reordering with plain-language explanations',
      '“From your answers” quote evidence chips & matching-only / quotable toggles',
      'Confirm-before-action dialogs & 2-discovery cadence with demo reset',
    ],
  },
  {
    badge: 'Simulated',
    accent: 'border-[rgba(234,180,122,0.42)] bg-[rgba(234,180,122,0.09)] text-[#EAB47A]',
    heading: 'Sandboxed world data',
    items: [
      'All 6 demo login accounts & surrounding student pool (zero real humans)',
      'Fictional “Horizon Demo University” setting',
      'Simulated persona replies in chat (optional server key or offline script)',
      'Browser-session state only — nothing persists across devices',
    ],
  },
  {
    badge: 'Planned',
    accent: 'border-[rgba(243,238,230,0.26)] bg-[rgba(243,238,230,0.05)] text-[#C5CDD8]',
    heading: 'Production roadmap',
    items: [
      'Real university email verification & campus-gated accounts',
      'Live person-to-person student conversations after matching',
      'Persistent encrypted database storage & permanent account deletion',
      'Full multi-campus yearly cycle enforcement & retention policies',
    ],
  },
];

export const RealVsSimulatedSection: React.FC<RealVsSimulatedSectionProps> = ({ reducedMotion }) => {
  return (
    <section
      id="real-vs-simulated"
      aria-labelledby="real-sim-heading"
      className="relative z-10 border-t border-[rgba(243,238,230,0.1)] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12 space-y-10">
        <div className="max-w-[44rem]">
          <p className="font-tech text-[0.75rem] uppercase tracking-[0.18em] text-[#A8B1BE]">
            13 · What’s Real vs. Simulated
          </p>
          <h2
            id="real-sim-heading"
            className="font-editorial mt-4 text-[#F3EEE6]"
            style={{
              fontSize: 'clamp(2.15rem, 4vw, 3.35rem)',
              lineHeight: 1.04,
              letterSpacing: '-0.02em',
            }}
          >
            We’d rather show you what’s real{' '}
            <span className="italic text-[#34D1BF]">than promise what isn’t.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {COLUMNS.map((col, idx) => (
            <motion.article
              key={col.badge}
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: reducedMotion ? 0 : idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.84)] p-6 space-y-4"
            >
              <span
                className={`inline-block rounded-full border px-3 py-0.5 font-tech text-[0.65rem] uppercase tracking-[0.12em] ${col.accent}`}
              >
                {col.badge}
              </span>
              <h3 className="font-editorial text-2xl text-[#F3EEE6]">{col.heading}</h3>
              <ul className="space-y-2.5 text-sm leading-relaxed text-[#C5CDD8]">
                {col.items.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[rgba(243,238,230,0.4)] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
