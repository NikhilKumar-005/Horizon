import React, { useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EvidenceChip } from '@/components/ui/EvidenceChip';
import type { MatchExplanationCard } from '@/types/horizon';

const MATCH_LENS_TABS = [
  { id: 'sharedGround', label: 'Shared Ground' },
  { id: 'alignedPerspectives', label: 'Aligned Perspectives' },
  { id: 'complementaryDynamics', label: 'Complementary & Differences' },
  { id: 'practicalReadiness', label: 'Practical Readiness' },
  { id: 'conversationStarters', label: 'Conversation Starters' },
] as const;

type MatchLensTabId = (typeof MATCH_LENS_TABS)[number]['id'];

interface MatchLensTabsPanelProps {
  card: MatchExplanationCard;
  anchorName: string;
  candidateName: string;
  reducedMotion: boolean;
  onTryStarterInChat: (prompt: string) => void;
}

export const MatchLensTabsPanel: React.FC<MatchLensTabsPanelProps> = ({
  card,
  anchorName,
  candidateName,
  reducedMotion,
  onTryStarterInChat,
}) => {
  const [activeTab, setActiveTab] = useState<MatchLensTabId>('sharedGround');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabListId = useId();
  const currentTabIndex = MATCH_LENS_TABS.findIndex((t) => t.id === activeTab);

  const selectTabByIdx = (idx: number, focus = false) => {
    const safe = (idx + MATCH_LENS_TABS.length) % MATCH_LENS_TABS.length;
    setActiveTab(MATCH_LENS_TABS[safe].id);
    const btn = tabRefs.current[safe];
    if (btn) {
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (focus) btn.focus();
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectTabByIdx(currentTabIndex + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectTabByIdx(currentTabIndex - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectTabByIdx(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectTabByIdx(MATCH_LENS_TABS.length - 1, true);
    }
  };

  return (
    <>
      <div
        role="tablist"
        id={tabListId}
        aria-label="Match card sections"
        onKeyDown={handleTabKeyDown}
        className="tab-scroll-mask flex overflow-x-auto border-b border-[rgba(243,238,230,0.12)] px-4 sm:px-8 scrollbar-none"
      >
        {MATCH_LENS_TABS.map((tab, idx) => {
          const selected = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`match-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`match-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              className={`relative shrink-0 whitespace-nowrap px-3.5 py-4 text-xs sm:text-sm font-medium transition-colors ${
                selected ? 'text-[#F3EEE6]' : 'text-[#A8B1BE] hover:text-[#E3E7EE]'
              }`}
            >
              {tab.label}
              {selected && (
                <motion.span
                  layoutId="demo-match-tab-underline"
                  transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-[#EB6B3A] to-[#34D1BF]"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="p-6 sm:p-8 min-h-[280px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            role="tabpanel"
            id={`match-panel-${activeTab}`}
            aria-labelledby={`match-tab-${activeTab}`}
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4"
          >
            {activeTab === 'sharedGround' && (
              <>
                {card.sharedGround.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-[rgba(243,238,230,0.16)] p-5 text-sm text-[#A8B1BE]">
                    Few overlapping surface hobbies here — this introduction leans more on
                    complementary pacing and underlying values.
                  </p>
                ) : (
                  card.sharedGround.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.62)] p-4 sm:p-5"
                    >
                      <p className="text-sm leading-relaxed text-[#F3EEE6]">{item.claim}</p>
                      <EvidenceChip
                        fromAnswers={item.fromAnswers}
                        candidateName={candidateName}
                        anchorName={anchorName}
                      />
                    </div>
                  ))
                )}
              </>
            )}

            {activeTab === 'alignedPerspectives' && (
              <>
                {card.alignedPerspectives.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-[rgba(243,238,230,0.16)] p-5 text-sm text-[#A8B1BE]">
                    Limited explicit philosophical overlap captured yet — check Complementary &amp;
                    Differences for how differing views might spark curiosity.
                  </p>
                ) : (
                  card.alignedPerspectives.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.62)] p-4 sm:p-5"
                    >
                      <p className="text-sm leading-relaxed text-[#F3EEE6]">{item.claim}</p>
                      <EvidenceChip
                        fromAnswers={item.fromAnswers}
                        candidateName={candidateName}
                        anchorName={anchorName}
                      />
                    </div>
                  ))
                )}
              </>
            )}

            {activeTab === 'complementaryDynamics' && (
              <div className="space-y-4">
                {card.complementaryDynamics.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[rgba(52,209,191,0.22)] bg-[rgba(7,9,15,0.62)] p-4 sm:p-5"
                  >
                    <p className="font-tech text-[0.6rem] uppercase tracking-[0.12em] text-[#34D1BF] mb-1">
                      Complementary Dynamic
                    </p>
                    <p className="text-sm leading-relaxed text-[#F3EEE6]">{item.claim}</p>
                    <EvidenceChip
                      fromAnswers={item.fromAnswers}
                      candidateName={candidateName}
                      anchorName={anchorName}
                    />
                  </div>
                ))}

                {card.differencesToNotice.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <p className="font-tech text-[0.64rem] uppercase tracking-[0.14em] text-[#EAB47A]">
                      Differences Worth Exploring Candidly
                    </p>
                    {card.differencesToNotice.map((diff) => (
                      <div
                        key={diff.id}
                        className="rounded-2xl border border-[rgba(234,180,122,0.3)] bg-[rgba(234,180,122,0.06)] p-4"
                      >
                        <p className="text-sm leading-relaxed text-[#F3EEE6]">{diff.claim}</p>
                        <EvidenceChip
                          fromAnswers={diff.fromAnswers}
                          candidateName={candidateName}
                          anchorName={anchorName}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {card.complementaryDynamics.length === 0 &&
                  card.differencesToNotice.length === 0 && (
                    <p className="rounded-2xl border border-dashed border-[rgba(243,238,230,0.16)] p-5 text-sm text-[#A8B1BE]">
                      Neither major clashes nor stark stylistic polarities stood out for this pair.
                    </p>
                  )}
              </div>
            )}

            {activeTab === 'practicalReadiness' && (
              <>
                {card.practicalReadiness.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.62)] p-4 sm:p-5"
                  >
                    <p className="text-sm leading-relaxed text-[#F3EEE6]">{item.claim}</p>
                    <EvidenceChip
                      fromAnswers={item.fromAnswers}
                      candidateName={candidateName}
                      anchorName={anchorName}
                    />
                  </div>
                ))}
              </>
            )}

            {activeTab === 'conversationStarters' && (
              <div className="space-y-4">
                {card.conversationStarters.map((starter) => (
                  <div
                    key={starter.id}
                    className="rounded-2xl border border-[rgba(235,107,58,0.28)] bg-[rgba(7,9,15,0.65)] p-4 sm:p-5"
                  >
                    <p className="text-sm sm:text-base font-medium leading-relaxed text-[#F3EEE6]">
                      {starter.prompt}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <EvidenceChip
                        fromAnswers={starter.fromAnswers}
                        candidateName={candidateName}
                        anchorName={anchorName}
                      />
                      <button
                        type="button"
                        onClick={() => onTryStarterInChat(starter.prompt)}
                        className="min-h-[34px] rounded-full border border-[rgba(52,209,191,0.4)] bg-[rgba(52,209,191,0.1)] px-3 py-1 text-xs font-medium text-[#6BE5D7] hover:bg-[rgba(52,209,191,0.2)]"
                      >
                        Try in chat →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
};
