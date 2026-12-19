import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { HowItWorksStepConversation } from './howItWorks/HowItWorksStepConversation';
import { HowItWorksStepDiscovery } from './howItWorks/HowItWorksStepDiscovery';
import { HowItWorksStepReview } from './howItWorks/HowItWorksStepReview';
import { HowItWorksStepSketch } from './howItWorks/HowItWorksStepSketch';

interface HowItWorksSectionProps {
  reducedMotion: boolean;
}

type StageId = 'sketch' | 'conversation' | 'review' | 'discovery';

const STAGES: { id: StageId; num: string; title: string; summary: string }[] = [
  {
    id: 'sketch',
    num: '01',
    title: 'The sketch',
    summary:
      'An original MBTI-style tendencies test (Quick 20 or Full 40) lays out four qualitative spectrum bars — never an official instrument. A test is a rough sketch; you get to correct it.',
  },
  {
    id: 'conversation',
    num: '02',
    title: 'The conversation',
    summary:
      'The Guide invites real stories and Agree / Mixed / Disagree stances in your own words. If a story diverges from your sketch, the Guide asks gently — and your lived answer wins.',
  },
  {
    id: 'review',
    num: '03',
    title: 'The review',
    summary:
      'On “Here’s what I understood”, you inspect every extracted card and choose per item: used for matching only (default) or can be quoted to a match.',
  },
  {
    id: 'discovery',
    num: '04',
    title: 'The discovery',
    summary:
      'Press and hold to spend one of two annual discoveries, and up to three explained introductions rise across the horizon.',
  },
];

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({ reducedMotion }) => {
  const [activeStage, setActiveStage] = useState<StageId>('sketch');
  const [disputedAxes, setDisputedAxes] = useState<string[]>(['JP']);
  const [stancePick, setStancePick] = useState<'agree' | 'mixed' | 'disagree'>('mixed');
  const [itemVis, setItemVis] = useState<'matching_only' | 'quotable'>('matching_only');
  const [holding, setHolding] = useState(false);
  const [holdPct, setHoldPct] = useState(0);
  const [holdComplete, setHoldComplete] = useState(false);

  const stageRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sentinelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const holdTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const els = sentinelRefs.current.filter(Boolean) as HTMLDivElement[];
    if (els.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-stage') as StageId | null;
            if (id) setActiveStage(id);
          }
        }
      },
      { rootMargin: '-36% 0px -48% 0px', threshold: 0.05 }
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
    };
  }, []);

  const toggleAxisFlag = (axis: string) => {
    setDisputedAxes((prev) =>
      prev.includes(axis) ? prev.filter((d) => d !== axis) : [...prev, axis]
    );
  };

  const startHoldPreview = () => {
    if (holdComplete) {
      setHoldComplete(false);
      setHoldPct(0);
      return;
    }
    if (reducedMotion) {
      setHoldPct(100);
      setHoldComplete(true);
      return;
    }
    setHolding(true);
    const start = Date.now();
    holdTimerRef.current = window.setInterval(() => {
      const p = Math.min(100, ((Date.now() - start) / 900) * 100);
      setHoldPct(p);
      if (p >= 100) {
        if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
        setHolding(false);
        setHoldComplete(true);
      }
    }, 20);
  };

  const stopHoldPreview = () => {
    if (holdTimerRef.current) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (!holdComplete) {
      setHolding(false);
      setHoldPct(0);
    }
  };

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-heading"
      className="relative z-10 border-t border-[rgba(243,238,230,0.1)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-tech text-[0.75rem] uppercase tracking-[0.18em] text-[#A8B1BE]">
                04 · How HORIZON Works
              </p>
              <span className="rounded-full border border-[rgba(52,209,191,0.4)] bg-[rgba(52,209,191,0.1)] px-2.5 py-0.5 font-tech text-[0.62rem] uppercase tracking-[0.12em] text-[#6BE5D7]">
                In the demo
              </span>
            </div>
            <h2
              id="how-heading"
              className="font-editorial mt-4 text-[#F3EEE6]"
              style={{
                fontSize: 'clamp(2.25rem, 4.1vw, 3.5rem)',
                lineHeight: 1.02,
                letterSpacing: '-0.02em',
              }}
            >
              Three acts in.{' '}
              <span className="italic text-[#FF8552]">Explained minds out.</span>
            </h2>

            <div className="mt-8 space-y-1 border-t border-[rgba(243,238,230,0.12)]">
              {STAGES.map((stage, i) => {
                const isActive = activeStage === stage.id;
                return (
                  <button
                    key={stage.id}
                    ref={(el) => {
                      stageRefs.current[i] = el;
                    }}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveStage(stage.id)}
                    className={`group w-full border-b border-[rgba(243,238,230,0.12)] py-4 text-left transition-colors ${
                      isActive ? 'text-[#F3EEE6]' : 'text-[#7C8798] hover:text-[#C5CDD8]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="flex items-baseline gap-3">
                        <span
                          className={`font-tech text-xs ${
                            isActive ? 'text-[#FF8552]' : 'text-[#7C8798]'
                          }`}
                        >
                          {stage.num}
                        </span>
                        <span className="text-lg font-medium">{stage.title}</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full transition-colors ${
                          isActive ? 'bg-[#34D1BF]' : 'bg-transparent'
                        }`}
                      />
                    </div>
                    <p
                      className={`mt-1.5 pl-7 text-sm leading-relaxed transition-colors ${
                        isActive ? 'text-[#C5CDD8]' : 'text-[#7C8798]'
                      }`}
                    >
                      {stage.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.86)] p-6 sm:p-8 shadow-[0_24px_70px_-28px_rgba(0,0,0,0.8)]">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(243,238,230,0.1)] pb-4">
                <span className="font-tech text-xs uppercase tracking-[0.15em] text-[#A8B1BE]">
                  Preview ·{' '}
                  {activeStage === 'sketch'
                    ? '01 Act 1 — The sketch'
                    : activeStage === 'conversation'
                      ? '02 Act 2 — The Guide'
                      : activeStage === 'review'
                        ? '03 Act 3 — Here’s what I understood'
                        : '04 Top-3 Discover & Confirm'}
                </span>
                <div className="flex gap-1.5" role="group" aria-label="Switch workflow step">
                  {STAGES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveStage(s.id)}
                      className={`min-h-[36px] min-w-[36px] rounded-full px-3 font-tech text-xs transition-colors ${
                        activeStage === s.id
                          ? 'bg-[#F3EEE6] text-[#07090F] font-medium'
                          : 'border border-[rgba(243,238,230,0.16)] text-[#A8B1BE] hover:text-[#F3EEE6]'
                      }`}
                    >
                      {s.num}
                    </button>
                  ))}
                </div>
              </div>

              <AnimatePresence mode="wait">
                {activeStage === 'sketch' && (
                  <HowItWorksStepSketch
                    disputedAxes={disputedAxes}
                    onToggleAxis={toggleAxisFlag}
                    reducedMotion={reducedMotion}
                  />
                )}
                {activeStage === 'conversation' && (
                  <HowItWorksStepConversation
                    stancePick={stancePick}
                    onPickStance={setStancePick}
                    reducedMotion={reducedMotion}
                  />
                )}
                {activeStage === 'review' && (
                  <HowItWorksStepReview
                    itemVis={itemVis}
                    onSetVis={setItemVis}
                    reducedMotion={reducedMotion}
                  />
                )}
                {activeStage === 'discovery' && (
                  <HowItWorksStepDiscovery
                    holding={holding}
                    holdPct={holdPct}
                    holdComplete={holdComplete}
                    onStartHold={startHoldPreview}
                    onStopHold={stopHoldPreview}
                    reducedMotion={reducedMotion}
                  />
                )}
              </AnimatePresence>
            </div>

            <div className="hidden lg:block space-y-6 pointer-events-none" aria-hidden="true">
              {STAGES.map((st, idx) => (
                <div
                  key={st.id}
                  ref={(el) => {
                    sentinelRefs.current[idx] = el;
                  }}
                  data-stage={st.id}
                  className="h-24"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
