import React, { useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MATCH_TABS } from '@/features/landing/data/illustrativeMatchCard';

interface MatchCardSectionProps {
  reducedMotion: boolean;
}

export const MatchCardSection: React.FC<MatchCardSectionProps> = ({ reducedMotion }) => {
  const [activeId, setActiveId] = useState<string>(MATCH_TABS[0].id);
  const [pinnedChipKey, setPinnedChipKey] = useState<string | null>(
    `${MATCH_TABS[0].id}-0`
  );
  const [hoveredChipKey, setHoveredChipKey] = useState<string | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabListId = useId();

  const currentIndex = MATCH_TABS.findIndex((t) => t.id === activeId);
  const currentTab = MATCH_TABS[currentIndex] || MATCH_TABS[0];

  const selectTabByIndex = (idx: number, focus = false) => {
    const safeIdx = (idx + MATCH_TABS.length) % MATCH_TABS.length;
    const next = MATCH_TABS[safeIdx];
    setActiveId(next.id);
    setPinnedChipKey(`${next.id}-0`);
    setHoveredChipKey(null);
    const btn = tabRefs.current[safeIdx];
    if (btn) {
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (focus) btn.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectTabByIndex(currentIndex + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectTabByIndex(currentIndex - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectTabByIndex(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectTabByIndex(MATCH_TABS.length - 1, true);
    }
  };

  return (
    <section
      id="match-card"
      aria-labelledby="match-card-heading"
      className="relative z-10 border-t border-[rgba(243,238,230,0.1)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span className="font-tech text-[0.75rem] uppercase tracking-[0.18em] text-[#A8B1BE]">
                06 · Inside the Introduction
              </span>
              <span className="rounded-full border border-[rgba(255,133,82,0.42)] bg-[rgba(235,107,58,0.1)] px-2.5 py-0.5 font-tech text-[0.65rem] uppercase tracking-[0.12em] text-[#FF8552] whitespace-nowrap">
                Illustrative example
              </span>
              <span className="rounded-full border border-[rgba(52,209,191,0.38)] bg-[rgba(52,209,191,0.08)] px-2.5 py-0.5 font-tech text-[0.65rem] uppercase tracking-[0.12em] text-[#6BE5D7] whitespace-nowrap">
                In the demo
              </span>
            </div>
            <h2
              id="match-card-heading"
              className="font-editorial mt-4 text-[#F3EEE6]"
              style={{
                fontSize: 'clamp(2.25rem, 4.4vw, 3.6rem)',
                lineHeight: 1.02,
                letterSpacing: '-0.02em',
              }}
            >
              Reasons, never a percentage.
            </h2>
          </div>

          <p className="max-w-[40ch] text-sm leading-relaxed text-[#A8B1BE]">
            Every claim carries a <strong className="text-[#F3EEE6]">“from your answers”</strong>{' '}
            pill — tap or hover any pill below to verify the exact reflections behind that claim.
          </p>
        </div>

        {/* Interactive 5-Section Match Card */}
        <article
          aria-label="Illustrative example match card"
          className="overflow-hidden rounded-2xl border border-[rgba(243,238,230,0.16)] bg-[rgba(12,16,25,0.86)]"
        >
          {/* Card Identity Header (Zero photos, zero scores) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[rgba(243,238,230,0.1)] px-6 py-6 sm:px-8">
            <div className="flex items-center gap-4">
              <div
                aria-hidden="true"
                className="h-12 w-12 shrink-0 rounded-full border border-[rgba(235,107,58,0.45)]"
                style={{
                  background:
                    'radial-gradient(circle at 35% 35%, #F3EEE6 0%, #EB6B3A 38%, #34D1BF 84%, #07090F 100%)',
                }}
              />
              <div>
                <p className="font-tech text-[0.7rem] uppercase tracking-[0.14em] text-[#34D1BF]">
                  Illustrative example · Meaningful fit
                </p>
                <h3 className="mt-0.5 text-lg sm:text-xl font-medium text-[#F3EEE6]">
                  Potential collaborator in Acoustic Design &amp; Systems
                </h3>
              </div>
            </div>
            <span className="font-tech text-xs text-[#A8B1BE] whitespace-nowrap">
              Evidence clarity: Rich reflection
            </span>
          </div>

          {/* Accessible Responsive Tablist — wraps cleanly on 390px without clipping */}
          <div
            role="tablist"
            aria-label="Match card sections"
            aria-labelledby={tabListId}
            onKeyDown={handleKeyDown}
            className="flex flex-wrap gap-x-1 sm:gap-x-3 border-b border-[rgba(243,238,230,0.12)] px-4 sm:px-8"
          >
            {MATCH_TABS.map((tab, idx) => {
              const selected = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectTabByIndex(idx, false)}
                  className={`relative whitespace-nowrap px-2.5 sm:px-3.5 py-3 sm:py-4 text-xs sm:text-sm font-medium transition-colors min-h-[44px] ${
                    selected ? 'text-[#F3EEE6]' : 'text-[#A8B1BE] hover:text-[#F3EEE6]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {selected && (
                    <motion.span
                      layoutId="match-tab-underline"
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-0 border-b-2 border-[#FF8552]"
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 380, damping: 32 }
                      }
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Crossfading Tab Panel with "from your answers" chips */}
          <div className="p-6 sm:p-8 min-h-[290px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTab.id}
                role="tabpanel"
                id={`panel-${currentTab.id}`}
                aria-labelledby={`tab-${currentTab.id}`}
                tabIndex={0}
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                <p className="font-editorial text-2xl sm:text-[1.75rem] text-[#F3EEE6]">
                  {currentTab.lead}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[rgba(243,238,230,0.08)] pt-6">
                  {currentTab.items.map((item, idx) => {
                    const key = `${currentTab.id}-${idx}`;
                    const isPinned = pinnedChipKey === key;
                    const isOpen = isPinned || hoveredChipKey === key;
                    return (
                      <div key={item.title} className="space-y-2.5">
                        <p className="text-[0.95rem] font-medium text-[#F3EEE6]">{item.title}</p>
                        <p className="text-sm leading-relaxed text-[#A8B1BE]">{item.detail}</p>

                        <div>
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onMouseEnter={() => setHoveredChipKey(key)}
                            onMouseLeave={() =>
                              setHoveredChipKey((curr) => (curr === key ? null : curr))
                            }
                            onClick={() => {
                              if (isPinned) {
                                setPinnedChipKey(null);
                                setHoveredChipKey(null);
                              } else {
                                setPinnedChipKey(key);
                              }
                            }}
                            className={`inline-flex min-h-[28px] items-center gap-1.5 rounded-full border px-3 py-0.5 font-tech text-[0.62rem] uppercase tracking-[0.1em] transition-colors ${
                              isOpen
                                ? 'border-[#FF8552] bg-[rgba(235,107,58,0.16)] text-[#FFB98A]'
                                : 'border-[rgba(234,180,122,0.38)] bg-[rgba(234,180,122,0.08)] text-[#EAB47A] hover:border-[#FF8552]'
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[#EB6B3A]" aria-hidden="true" />
                            <span>from your answers {isOpen ? '−' : '+'}</span>
                          </button>

                          {isOpen && (
                            <div className="mt-2.5 rounded-xl border border-[rgba(243,238,230,0.12)] bg-[#080B12] p-3 text-xs space-y-1.5">
                              <p className="text-[#C5CDD8]">
                                <span className="font-tech text-[0.6rem] uppercase text-[#FFAD87] mr-1.5">
                                  You:
                                </span>
                                {item.yourQuote}
                              </p>
                              <p className="text-[#C5CDD8]">
                                <span className="font-tech text-[0.6rem] uppercase text-[#6BE5D7] mr-1.5">
                                  Match:
                                </span>
                                {item.theirQuote}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="font-tech pt-2 text-xs text-[#A8B1BE]">{currentTab.note}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </article>
      </div>
    </section>
  );
};
