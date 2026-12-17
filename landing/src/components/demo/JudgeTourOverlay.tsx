import React from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDemoStore } from '../../store/demoStore';

interface TourStepDef {
  title: string;
  body: string;
  ctaLabel: string;
  buildPath: (firstMatchId?: string) => string;
}

const TOUR_STEPS: TourStepDef[] = [
  {
    title: '1. Pick a student perspective (or build your own)',
    body: 'Choose Aarav (analytical ML), Meera (social design), or Sam (low-evidence newcomer) inside a temporary sandbox.',
    ctaLabel: 'Go to Personas',
    buildPath: () => '/demo',
  },
  {
    title: '2. Experience the staggered Top-3 Reveal',
    body: 'HORIZON surfaces three complementary peers ordered internally with zero percentages shown.',
    ctaLabel: 'Go to Discover',
    buildPath: () => '/demo/discover',
  },
  {
    title: '3. Inspect a tabbed Match Card & grounded proof',
    body: 'Open any match to browse five explanation lenses and inspect “from your answers” evidence chips.',
    ctaLabel: 'Open Match Card',
    buildPath: (id) => `/demo/match/${id || 'nadia-okafor'}`,
  },
  {
    title: '4. Test live What-If shifts & 6 engine stages',
    body: 'Change stress cadence or communication preferences in the What-If Lab, or inspect “Under the hood · 6 stages”.',
    ctaLabel: 'Try What-If Lab',
    buildPath: (id) => `/demo/match/${id || 'nadia-okafor'}`,
  },
  {
    title: '5. Chat with a grounded demo persona',
    body: 'Tap conversation starters from the match card; replies come only from that persona’s fictional profile.',
    ctaLabel: 'Open Chat',
    buildPath: (id) => `/demo/chat/${id || 'nadia-okafor'}`,
  },
];

export const JudgeTourOverlay: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const judgeMode = useDemoStore((s) => s.judgeMode);
  const tourDismissed = useDemoStore((s) => s.tourDismissed);
  const tourStep = useDemoStore((s) => s.tourStep);
  const discoveredResult = useDemoStore((s) => s.discoveredResult);
  const setTourStep = useDemoStore((s) => s.setTourStep);
  const dismissTour = useDemoStore((s) => s.dismissTour);

  if (!judgeMode || tourDismissed) return null;

  const safeIdx = Math.min(TOUR_STEPS.length - 1, Math.max(0, tourStep));
  const step = TOUR_STEPS[safeIdx];
  const firstMatchId = discoveredResult?.matches?.[0]?.candidate.id;
  const targetPath = step.buildPath(firstMatchId);
  const alreadyOnTarget = location.pathname === targetPath;

  return (
    <motion.aside
      aria-label="Judge guided tour"
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="fixed bottom-16 right-3 left-3 sm:left-auto sm:bottom-5 sm:right-5 z-[60] sm:w-[340px] rounded-2xl border border-[rgba(52,209,191,0.48)] bg-[rgba(14,19,29,0.96)] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.82)] backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-tech text-[0.6rem] uppercase tracking-[0.14em] text-[#6BE5D7]">
          Judge Tour · Step {safeIdx + 1} of {TOUR_STEPS.length}
        </span>
        <button
          type="button"
          onClick={dismissTour}
          className="font-tech text-[0.6rem] uppercase tracking-[0.1em] text-[#A8B1BE] hover:text-[#F3EEE6]"
        >
          Dismiss
        </button>
      </div>

      <h2 className="font-editorial mt-1.5 text-lg text-[#F3EEE6]">{step.title}</h2>
      <p className="mt-1 text-xs leading-relaxed text-[#C5CDD8]">{step.body}</p>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safeIdx === 0}
            onClick={() => setTourStep(Math.max(0, safeIdx - 1))}
            className="min-h-[32px] rounded-full border border-[rgba(243,238,230,0.18)] px-2.5 text-[0.7rem] text-[#C5CDD8] disabled:opacity-40"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={() => {
              if (safeIdx + 1 < TOUR_STEPS.length) {
                setTourStep(safeIdx + 1);
              } else {
                dismissTour();
              }
            }}
            className="min-h-[32px] rounded-full border border-[rgba(52,209,191,0.4)] px-3 text-[0.7rem] text-[#6BE5D7] hover:bg-[rgba(52,209,191,0.12)]"
          >
            {safeIdx + 1 < TOUR_STEPS.length ? 'Next →' : 'Finish'}
          </button>
        </div>

        {!alreadyOnTarget && (
          <button
            type="button"
            onClick={() => navigate(targetPath)}
            className="min-h-[32px] rounded-full bg-[#34D1BF] px-3 text-[0.7rem] font-semibold text-[#07090F] hover:bg-[#6BE5D7]"
          >
            {step.ctaLabel}
          </button>
        )}
      </div>
    </motion.aside>
  );
};
