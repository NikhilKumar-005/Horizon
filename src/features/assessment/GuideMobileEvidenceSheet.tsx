import React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Act2EvidencePanel } from '@/features/assessment/Act2EvidencePanel';
import type { InsightTheme, StudentInsight, StudentStance } from '@/types/horizon';

interface GuideMobileEvidenceSheetProps {
  open: boolean;
  onClose: () => void;
  insights: StudentInsight[];
  stances: StudentStance[];
  coveredThemes: InsightTheme[];
  activeTheme?: InsightTheme;
  reducedMotion: boolean;
  onEditInsight: (id: string, next: string) => void;
  onRemoveInsight: (id: string) => void;
  onFlagNotRight: (ins: StudentInsight) => void;
  onEditStanceReasoning: (statementId: string, nextReasoning: string) => void;
  onRemoveStance: (statementId: string) => void;
}

export const GuideMobileEvidenceSheet: React.FC<GuideMobileEvidenceSheetProps> = ({
  open,
  onClose,
  insights,
  stances,
  coveredThemes,
  activeTheme,
  reducedMotion,
  onEditInsight,
  onRemoveInsight,
  onFlagNotRight,
  onEditStanceReasoning,
  onRemoveStance,
}) => {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="What I'm understanding panel"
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
            className="relative max-h-[82vh] overflow-y-auto rounded-t-3xl border-t border-[rgba(243,238,230,0.2)] bg-[#0E131D] p-5 pb-10"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-tech text-[0.66rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
                Evidence &amp; Stances
              </span>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[38px] rounded-full border border-[rgba(243,238,230,0.22)] px-4 py-1 text-xs text-[#F3EEE6]"
              >
                Close
              </button>
            </div>
            <Act2EvidencePanel
              insights={insights}
              stances={stances}
              coveredThemes={coveredThemes}
              activeTheme={activeTheme}
              reducedMotion={reducedMotion}
              onEditInsight={onEditInsight}
              onRemoveInsight={onRemoveInsight}
              onFlagNotRight={onFlagNotRight}
              onEditStanceReasoning={onEditStanceReasoning}
              onRemoveStance={onRemoveStance}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
