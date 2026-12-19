import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

interface WhatIfPreviewSectionProps {
  reducedMotion: boolean;
}

type StressChoice = 'alone' | 'talk';

interface MiniCardItem {
  id: string;
  name: string;
  program: string;
  note: string;
  warm: string;
  cool: string;
}

const RANK_ALONE: MiniCardItem[] = [
  {
    id: 'nadia',
    name: 'Nadia Okafor',
    program: 'CS & Philosophy · 3rd year',
    note: 'Quiet solo recharge before talking calmly matches your midterm cadence.',
    warm: '#EB6B3A',
    cool: '#34D1BF',
  },
  {
    id: 'siddharth',
    name: 'Siddharth Kulkarni',
    program: 'Applied Systems · 3rd year',
    note: 'Clean written notes and shared evening study hours fit smoothly.',
    warm: '#D97B48',
    cool: '#4FA9A2',
  },
  {
    id: 'talia',
    name: 'Talia Morales',
    program: 'Human-Computer Interaction · 3rd year',
    note: 'Patient listening style balances your preference for initial space.',
    warm: '#FF8552',
    cool: '#6FB8B0',
  },
];

const RANK_TALK: MiniCardItem[] = [
  {
    id: 'rohan',
    name: 'Rohan Desai',
    program: 'Business & Economics · 3rd year',
    note: 'Loves thinking tension out loud rapidly — moved into lead fit.',
    warm: '#FF8552',
    cool: '#34D1BF',
  },
  {
    id: 'meera',
    name: 'Meera Iyer',
    program: 'Design & Social Innovation · 3rd year',
    note: 'Talks stress through over quick whiteboard sketches — matches live debriefing.',
    warm: '#FF8552',
    cool: '#6FB8B0',
  },
  {
    id: 'nadia',
    name: 'Nadia Okafor',
    program: 'CS & Philosophy · 3rd year',
    note: 'Steady intellectual ground remains, while pacing now carries a note to check.',
    warm: '#EB6B3A',
    cool: '#34D1BF',
  },
];

export const WhatIfPreviewSection: React.FC<WhatIfPreviewSectionProps> = ({ reducedMotion }) => {
  const [stress, setStress] = useState<StressChoice>('alone');
  const cards = stress === 'alone' ? RANK_ALONE : RANK_TALK;

  return (
    <section
      id="what-if"
      aria-labelledby="what-if-heading"
      className="relative z-10 border-t border-[rgba(243,238,230,0.1)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Controls & Explanation */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-tech text-[0.75rem] uppercase tracking-[0.18em] text-[#A8B1BE]">
                07 · What If…
              </p>
              <span className="rounded-full border border-[rgba(52,209,191,0.4)] bg-[rgba(52,209,191,0.1)] px-2.5 py-0.5 font-tech text-[0.62rem] uppercase tracking-[0.12em] text-[#6BE5D7]">
                In the demo
              </span>
            </div>

            <h2
              id="what-if-heading"
              className="font-editorial text-[#F3EEE6]"
              style={{
                fontSize: 'clamp(2.25rem, 4.3vw, 3.55rem)',
                lineHeight: 1.02,
                letterSpacing: '-0.02em',
              }}
            >
              Change one answer.{' '}
              <span className="italic text-[#34D1BF]">Watch the reasoning shift.</span>
            </h2>

            <p className="text-[1.02rem] leading-[1.65] text-[#C5CDD8]">
              Transparency means you can see why a match appears. Inside the What-If Lab, you can
              flip a reflection temporarily without touching your saved answers and watch how your
              top three reorder with a plain explanation.
            </p>

            <div className="rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.84)] p-5 space-y-3">
              <p className="font-tech text-[0.64rem] uppercase tracking-[0.14em] text-[#EAB47A]">
                Hypothetical toggle · “How do you handle heavy stress?”
              </p>
              <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Test stress response effect on matches">
                <button
                  type="button"
                  role="radio"
                  aria-checked={stress === 'alone'}
                  onClick={() => setStress('alone')}
                  className={`min-h-[42px] rounded-full border px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                    stress === 'alone'
                      ? 'border-[#EB6B3A] bg-[rgba(235,107,58,0.18)] text-[#F3EEE6]'
                      : 'border-[rgba(243,238,230,0.18)] text-[#A8B1BE] hover:text-[#F3EEE6]'
                  }`}
                >
                  Take quiet space first
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={stress === 'talk'}
                  onClick={() => setStress('talk')}
                  className={`min-h-[42px] rounded-full border px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                    stress === 'talk'
                      ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.18)] text-[#F3EEE6]'
                      : 'border-[rgba(243,238,230,0.18)] text-[#A8B1BE] hover:text-[#F3EEE6]'
                  }`}
                >
                  Talk it through aloud
                </button>
              </div>
              <p className="text-xs text-[#A8B1BE]">
                <strong className="text-[#F3EEE6]">Why this shifted:</strong>{' '}
                {stress === 'alone'
                  ? 'Peers who respect unhurried quiet before unpacking tension rise cleanly to the front.'
                  : 'Rohan and Meera moved up because they also process pressure out loud in real time.'}
              </p>
            </div>
          </div>

          {/* Live reordering Top-3 cards */}
          <div className="lg:col-span-7 space-y-3">
            {cards.map((card, idx) => (
              <motion.article
                key={card.id}
                layout={!reducedMotion}
                transition={{ duration: reducedMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.86)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div
                    aria-hidden="true"
                    className="h-11 w-11 shrink-0 rounded-full border border-[rgba(243,238,230,0.22)]"
                    style={{
                      background: `radial-gradient(circle at 35% 35%, #F3EEE6 0%, ${card.warm} 38%, ${card.cool} 82%, #07090F 100%)`,
                    }}
                  />
                  <div>
                    <p className="font-tech text-[0.6rem] uppercase tracking-[0.12em] text-[#6BE5D7]">
                      {idx === 0 ? 'Strongest current lead' : idx === 1 ? 'Complementary lead' : 'Grounded fit'} · Zero scores
                    </p>
                    <h3 className="font-editorial text-2xl text-[#F3EEE6]">{card.name}</h3>
                    <p className="font-tech text-xs text-[#A8B1BE]">{card.program}</p>
                    <p className="mt-2 text-sm text-[#C5CDD8]">{card.note}</p>
                  </div>
                </div>
              </motion.article>
            ))}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <span className="font-tech text-xs text-[#A8B1BE]">
                Illustrative reordering · Run the live What-If Lab inside any match card
              </span>
              <Link
                to="/demo?persona=aarav"
                className="font-tech text-xs uppercase tracking-[0.12em] text-[#34D1BF] no-underline hover:underline"
              >
                Try full What-If Lab as Aarav →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
