import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { OrbAvatar } from '@/components/ui/OrbAvatar';
import { LOGIN_PERSONA_PROFILES } from '@/data/students/loginPersonas';

interface SlideVisualProps {
  active: boolean;
  reducedMotion: boolean;
}

const SLIDE4_LEADS = [
  { persona: LOGIN_PERSONA_PROFILES[0], role: 'Shared Ground Lead', chip: 'from your answers · Coping' },
  { persona: LOGIN_PERSONA_PROFILES[1], role: 'Complementary Lead', chip: 'from your answers · Strengths' },
  { persona: LOGIN_PERSONA_PROFILES[2], role: 'Practical Fit Lead', chip: 'from your answers · Hours' },
];

export const IntroSlide4Visual: React.FC<SlideVisualProps> = ({ active, reducedMotion }) => {
  const [phase, setPhase] = useState<'holding' | 'revealed'>('revealed');

  useEffect(() => {
    if (!active || reducedMotion) {
      setPhase('revealed');
      return;
    }
    setPhase('holding');
    let timer = window.setTimeout(() => setPhase('revealed'), 1400);
    const loop = window.setInterval(() => {
      setPhase((p) => {
        if (p === 'holding') return 'revealed';
        window.clearTimeout(timer);
        timer = window.setTimeout(() => setPhase('revealed'), 1400);
        return 'holding';
      });
    }, 3400);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(loop);
    };
  }, [active, reducedMotion]);

  return (
    <div className="rounded-3xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.82)] p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[rgba(235,107,58,0.34)] bg-[rgba(235,107,58,0.08)] px-4 py-3">
        <div>
          <p className="font-tech text-[0.58rem] uppercase tracking-[0.12em] text-[#FFAD87]">
            Press &amp; hold confirmation
          </p>
          <p className="text-xs text-[#F3EEE6] mt-0.5">Uses 1 of 2 · Reset always available</p>
        </div>
        <div className="relative flex h-10 w-24 items-center justify-center overflow-hidden rounded-full bg-[#EB6B3A] px-2.5 text-[0.65rem] font-semibold text-[#07090F]">
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ width: phase === 'revealed' || reducedMotion ? '100%' : '58%' }}
            transition={{ duration: reducedMotion ? 0 : 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 left-0 bg-[rgba(243,238,230,0.34)]"
          />
          <span className="relative">{phase === 'revealed' ? 'Confirmed' : 'Holding…'}</span>
        </div>
      </div>

      <div className="space-y-2.5">
        {SLIDE4_LEADS.map((item, idx) => (
          <motion.div
            key={item.persona.id}
            initial={false}
            animate={{
              opacity: phase === 'revealed' || reducedMotion ? 1 : 0.45,
              y: phase === 'revealed' || reducedMotion ? 0 : 6,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.45,
              delay: reducedMotion ? 0 : idx * 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex items-center justify-between gap-3 rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[#080B12] px-3.5 py-2.5"
          >
            <div className="flex items-center gap-3 min-w-0">
              <OrbAvatar signature={item.persona.orbSignature} size={36} />
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#F3EEE6] truncate">{item.role}</p>
                <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-[rgba(234,180,122,0.38)] bg-[rgba(234,180,122,0.08)] px-2 py-0.5 font-tech text-[0.54rem] uppercase tracking-[0.08em] text-[#EAB47A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#EB6B3A]" aria-hidden="true" />
                  {item.chip}
                </span>
              </div>
            </div>
            <span className="font-tech text-[0.58rem] uppercase text-[#6BE5D7] shrink-0">
              Zero scores
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export const IntroSlide5Visual: React.FC<SlideVisualProps> = ({ active, reducedMotion }) => {
  const [swapped, setSwapped] = useState(false);

  useEffect(() => {
    if (!active || reducedMotion) return;
    const id = window.setInterval(() => setSwapped((s) => !s), 2600);
    return () => window.clearInterval(id);
  }, [active, reducedMotion]);

  const order = swapped ? ['Meera', 'Aarav'] : ['Aarav', 'Meera'];

  return (
    <div className="rounded-3xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.82)] p-5 sm:p-6 space-y-3.5">
      {/* Mini What-If live swap */}
      <div className="rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[#080B12] p-3.5 space-y-2">
        <p className="font-tech text-[0.58rem] uppercase tracking-[0.12em] text-[#34D1BF]">
          What-If Lab · Stress preference flipped
        </p>
        <div className="grid grid-cols-2 gap-2">
          {order.map((name, idx) => (
            <motion.div
              key={name}
              layout={!reducedMotion}
              transition={{ duration: reducedMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
              className={`rounded-xl border px-3 py-2 text-xs ${
                idx === 0
                  ? 'border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.09)] text-[#F3EEE6]'
                  : 'border-[rgba(243,238,230,0.12)] text-[#A8B1BE]'
              }`}
            >
              <span className="font-medium">{name}</span>
              {idx === 0 && (
                <span className="ml-1.5 font-tech text-[0.52rem] uppercase text-[#6BE5D7]">
                  Moved up
                </span>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Simulated chat bubble with authentic badge */}
      <div className="rounded-2xl border border-[rgba(234,180,122,0.34)] bg-[rgba(234,180,122,0.06)] p-3.5 space-y-1.5">
        <span className="inline-block rounded-full border border-[rgba(234,180,122,0.45)] bg-[rgba(234,180,122,0.12)] px-2.5 py-0.5 font-tech text-[0.56rem] uppercase tracking-[0.1em] text-[#EAB47A]">
          Demo persona: simulated replies
        </span>
        <p className="text-xs text-[#E3E7EE] leading-relaxed">
          “Talking tension out over tea usually unlocks what a long slack thread cannot.”
        </p>
      </div>

      {/* Compact Tour mode 6-stage pipeline indicator */}
      <div className="rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[#080B12] p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-tech text-[0.58rem] uppercase tracking-[0.12em] text-[#FFAD87]">
            Tour Mode · Under the hood
          </span>
          <span className="font-tech text-[0.56rem] text-[#6BE5D7]">6 stages · Qualitative</span>
        </div>
        <div className="grid grid-cols-6 gap-1.5" aria-hidden="true">
          {['01', '02', '03', '04', '05', '06'].map((stage, i) => (
            <div
              key={stage}
              className="rounded-lg border border-[rgba(52,209,191,0.32)] bg-[rgba(52,209,191,0.08)] py-1 text-center font-tech text-[0.56rem] text-[#6BE5D7]"
              style={{ opacity: i === 5 || active ? 1 : 0.7 }}
            >
              {stage}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const REALITY_COLUMNS = [
  {
    badge: 'In the demo',
    accent: 'border-[rgba(52,209,191,0.42)] bg-[rgba(52,209,191,0.09)] text-[#6BE5D7]',
    items: [
      '6-stage Python engine evaluating seeded profiles in memory',
      '3-act onboarding (sketch, The Guide, Consent review)',
      'What-If Lab live reordering with plain-English explanations',
      '“From your answers” chips, toggles & 2-discovery reset',
    ],
  },
  {
    badge: 'Simulated',
    accent: 'border-[rgba(234,180,122,0.42)] bg-[rgba(234,180,122,0.09)] text-[#EAB47A]',
    items: [
      'All 6 login accounts & 25 pool students (zero real humans)',
      'Fictional “Horizon Demo University” setting',
      'Simulated persona replies in chat',
      'Browser session state only — nothing persists across devices',
    ],
  },
  {
    badge: 'Planned',
    accent: 'border-[rgba(243,238,230,0.26)] bg-[rgba(243,238,230,0.05)] text-[#C5CDD8]',
    items: [
      'Real university email verification & campus accounts',
      'Live person-to-person student conversations',
      'Encrypted persistent storage & permanent deletion',
      'Multi-campus 12-month yearly cycle enforcement',
    ],
  },
];

export const IntroSlide6Visual: React.FC<SlideVisualProps> = ({ active, reducedMotion }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
      {REALITY_COLUMNS.map((col, idx) => (
        <motion.article
          key={col.badge}
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={active ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.45,
            delay: reducedMotion ? 0 : idx * 0.08,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.86)] p-4 sm:p-5 space-y-3"
        >
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 font-tech text-[0.6rem] uppercase tracking-[0.12em] ${col.accent}`}
          >
            {col.badge}
          </span>
          <ul className="space-y-2 text-xs leading-relaxed text-[#C5CDD8]">
            {col.items.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[rgba(243,238,230,0.38)] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.article>
      ))}
    </div>
  );
};
