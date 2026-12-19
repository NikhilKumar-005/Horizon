import React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { WhatIfLabPanel } from '@/features/demo/WhatIfLabPanel';
import type { ProfileOverrides } from '@/lib/demoStore';
import type { RankedMatchResult, StudentProfile } from '@/types/horizon';

interface MobileWhatIfSheetProps {
  open: boolean;
  onClose: () => void;
  baseAnchor: StudentProfile;
  effectiveAnchor: StudentProfile;
  currentCandidateId: string;
  baselineTop3: RankedMatchResult[];
  liveTop3: RankedMatchResult[];
  evaluateProposed: (overrides: ProfileOverrides) => RankedMatchResult[];
  reducedMotion: boolean;
}

export const MobileWhatIfSheet: React.FC<MobileWhatIfSheetProps> = ({
  open,
  onClose,
  baseAnchor,
  effectiveAnchor,
  currentCandidateId,
  baselineTop3,
  liveTop3,
  evaluateProposed,
  reducedMotion,
}) => {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="What-If simulation lab"
          className="lg:hidden fixed inset-0 z-[75] flex flex-col justify-end"
        >
          <div
            onClick={onClose}
            className="absolute inset-0 bg-[rgba(5,7,12,0.75)] backdrop-blur-sm"
          />
          <motion.div
            initial={reducedMotion ? false : { y: '100%' }}
            animate={{ y: 0 }}
            exit={reducedMotion ? undefined : { y: '100%' }}
            transition={{ duration: reducedMotion ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[84vh] overflow-y-auto rounded-t-3xl border-t border-[rgba(243,238,230,0.2)] bg-[#0E131D] p-5 pb-10"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-tech text-[0.66rem] uppercase tracking-[0.14em] text-[#34D1BF]">
                What-If Simulation Lab
              </span>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[38px] rounded-full border border-[rgba(243,238,230,0.22)] px-4 py-1 text-xs text-[#F3EEE6]"
              >
                Close
              </button>
            </div>
            <WhatIfLabPanel
              baseAnchor={baseAnchor}
              effectiveAnchor={effectiveAnchor}
              currentCandidateId={currentCandidateId}
              baselineTop3={baselineTop3}
              liveTop3={liveTop3}
              evaluateProposed={evaluateProposed}
              reducedMotion={reducedMotion}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
