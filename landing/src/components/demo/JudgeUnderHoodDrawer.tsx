import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { QualitativeStageStatus, StageDiagnostics } from '../../engine/types';

interface JudgeUnderHoodDrawerProps {
  open: boolean;
  onClose: () => void;
  candidateName: string;
  anchorName: string;
  stages: StageDiagnostics[];
  reducedMotion: boolean;
}

const STATUS_STYLE: Record<QualitativeStageStatus, string> = {
  Passed: 'border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.14)] text-[#6BE5D7]',
  Strong: 'border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.14)] text-[#6BE5D7]',
  Solid: 'border-[rgba(234,180,122,0.45)] bg-[rgba(234,180,122,0.14)] text-[#EAB47A]',
  Emerging: 'border-[rgba(235,107,58,0.45)] bg-[rgba(235,107,58,0.12)] text-[#FFAD87]',
  'Not enough evidence':
    'border-[rgba(243,238,230,0.22)] bg-[rgba(243,238,230,0.06)] text-[#C5CDD8]',
  Filtered: 'border-[rgba(255,133,82,0.5)] bg-[rgba(235,107,58,0.16)] text-[#FFAD87]',
};

export const JudgeUnderHoodDrawer: React.FC<JudgeUnderHoodDrawerProps> = ({
  open,
  onClose,
  candidateName,
  anchorName,
  stages,
  reducedMotion,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const drawerNode = (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="under-hood-title"
          className="fixed inset-0 z-[75] flex justify-end"
        >
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[rgba(5,7,12,0.72)] backdrop-blur-sm"
          />

          <motion.aside
            initial={reducedMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={reducedMotion ? undefined : { x: '100%' }}
            transition={{ duration: reducedMotion ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-[540px] flex-col border-l border-[rgba(243,238,230,0.18)] bg-[#0E131D] shadow-[-24px_0_64px_rgba(0,0,0,0.8)]"
          >
            <header className="flex items-start justify-between gap-4 border-b border-[rgba(243,238,230,0.12)] px-5 py-4 sm:px-6 sm:py-5">
              <div>
                <p className="font-tech text-[0.66rem] uppercase tracking-[0.15em] text-[#34D1BF]">
                  Judge Mode · Under the Hood (6 Stages)
                </p>
                <h2 id="under-hood-title" className="font-editorial mt-1 text-2xl text-[#F3EEE6]">
                  {anchorName} ↔ {candidateName}
                </h2>
                <p className="mt-1 text-xs text-[#A8B1BE]">
                  Qualitative stage diagnostics and dot meters — zero raw percentages or weights
                  exposed.
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                className="min-h-[42px] shrink-0 rounded-full border border-[rgba(243,238,230,0.22)] px-4 py-1.5 text-xs font-medium text-[#F3EEE6] hover:border-[#FF8552] hover:text-[#FF8552]"
              >
                Close
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-4">
              {stages.map((st) => (
                <article
                  key={st.stage}
                  className="rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(7,9,15,0.68)] p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-editorial text-lg text-[#F3EEE6]">{st.label}</h3>
                    <div className="flex items-center gap-2.5">
                      {/* 4-dot qualitative meter (never percentage numbers) */}
                      <div
                        className="flex items-center gap-1"
                        aria-label={`Stage strength ${st.dotLevel} of 4 dots`}
                      >
                        {[1, 2, 3, 4].map((idx) => (
                          <span
                            key={idx}
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-full ${
                              idx <= st.dotLevel
                                ? st.dotLevel >= 3
                                  ? 'bg-[#34D1BF]'
                                  : 'bg-[#EB6B3A]'
                                : 'bg-[rgba(243,238,230,0.16)]'
                            }`}
                          />
                        ))}
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-tech text-[0.6rem] uppercase tracking-[0.1em] ${STATUS_STYLE[st.status]}`}
                      >
                        {st.status}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[#C5CDD8]">{st.summary}</p>

                  {st.evidence.length > 0 && (
                    <ul className="mt-3 space-y-2 border-t border-[rgba(243,238,230,0.08)] pt-3">
                      {st.evidence.map((ev) => (
                        <li key={ev.id} className="text-xs leading-relaxed text-[#E3E7EE]">
                          <span className="font-tech mr-1.5 text-[0.6rem] uppercase tracking-[0.08em] text-[#EAB47A]">
                            [{ev.kind}]
                          </span>
                          {ev.claim}
                          <p className="mt-1 pl-3 border-l border-[rgba(52,209,191,0.3)] text-[0.7rem] text-[#A8B1BE]">
                            {anchorName}: “{ev.fromAnswers.anchorQuote}” · {candidateName}: “
                            {ev.fromAnswers.candidateQuote}”
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );

  return typeof document !== 'undefined' ? createPortal(drawerNode, document.body) : null;
};
