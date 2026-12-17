import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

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

const SKETCH_AXES = [
  { id: 'EI', left: 'Outward energy', right: 'Solitary recharge', pole: 'I', clarity: 'Moderate', side: 'right', pct: 32 },
  { id: 'SN', left: 'Concrete details', right: 'Big-picture patterns', pole: 'N', clarity: 'Clear', side: 'right', pct: 42 },
  { id: 'TF', left: 'Criteria first', right: 'Human impact first', pole: 'T', clarity: 'Slight', side: 'left', pct: 18 },
  { id: 'JP', left: 'Planned ahead', right: 'Flexible flow', pole: 'J', clarity: 'Moderate', side: 'left', pct: 30 },
] as const;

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
          {/* Sticky left step column */}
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

          {/* Right column: live interactive mockups echoing the real demo acts */}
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
                {/* STEP 01: MBTI-style sketch with spectrum bars + Feels right / Not quite */}
                {activeStage === 'sketch' && (
                  <motion.div
                    key="sketch"
                    initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-tech text-[0.68rem] uppercase tracking-[0.14em] text-[#EB6B3A]">
                        Quick (20) or Full (40) · Not official MBTI
                      </span>
                      <span className="font-tech text-[0.66rem] text-[#A8B1BE]">
                        Try flagging “Not quite” below
                      </span>
                    </div>

                    <div className="space-y-3">
                      {SKETCH_AXES.map((ax) => {
                        const disputed = disputedAxes.includes(ax.id);
                        return (
                          <div
                            key={ax.id}
                            className={`rounded-xl border p-3.5 transition-colors ${
                              disputed
                                ? 'border-[rgba(235,107,58,0.48)] bg-[rgba(235,107,58,0.08)]'
                                : 'border-[rgba(243,238,230,0.12)] bg-[#080B12]'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-medium text-[#F3EEE6]">
                                {ax.clarity} lean ·{' '}
                                <span className="text-[#6BE5D7]">
                                  {ax.side === 'right' ? ax.right : ax.left}
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleAxisFlag(ax.id)}
                                className={`min-h-[30px] rounded-full border px-2.5 py-0.5 font-tech text-[0.6rem] uppercase tracking-[0.08em] transition-colors ${
                                  disputed
                                    ? 'border-[#FF8552] bg-[rgba(235,107,58,0.2)] text-[#FFAD87]'
                                    : 'border-[rgba(52,209,191,0.35)] bg-[rgba(52,209,191,0.08)] text-[#6BE5D7]'
                                }`}
                              >
                                {disputed ? 'Not quite (flagged)' : 'Feels right'}
                              </button>
                            </div>
                            <div
                              aria-hidden="true"
                              className="relative mt-2.5 h-2 rounded-full bg-[rgba(243,238,230,0.08)] overflow-hidden"
                            >
                              <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-[rgba(243,238,230,0.28)]" />
                              <motion.div
                                initial={reducedMotion ? false : { width: 0 }}
                                animate={{ width: `${ax.pct}%` }}
                                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                                className="absolute top-0 bottom-0 rounded-full"
                                style={{
                                  left: ax.side === 'right' ? '50%' : undefined,
                                  right: ax.side === 'left' ? '50%' : undefined,
                                  background: disputed ? '#EB6B3A' : '#34D1BF',
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <p className="border-t border-[rgba(243,238,230,0.1)] pt-3 text-xs text-[#C5CDD8]">
                      A test is a rough sketch — any axis marked{' '}
                      <strong className="text-[#FFAD87]">Not quite</strong> gets gently explored by
                      The Guide next, and your own answer wins.
                    </p>
                  </motion.div>
                )}

                {/* STEP 02: The Guide conversation + mismatch correction + live quote + Stance card */}
                {activeStage === 'conversation' && (
                  <motion.div
                    key="conversation"
                    initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="grid gap-4 sm:grid-cols-[1.15fr_0.9fr]"
                  >
                    <div className="space-y-3">
                      <div className="rounded-xl border border-[rgba(52,209,191,0.25)] bg-[#080B12] p-3.5 text-xs leading-relaxed text-[#E3E7EE]">
                        <p className="font-tech text-[0.58rem] uppercase tracking-[0.12em] text-[#6BE5D7] mb-1">
                          The Guide · Gentle mismatch check
                        </p>
                        “On the sketch you leaned toward planning ahead, yet your story sounded
                        spontaneous. Which feels truer day to day?”
                      </div>

                      <div className="rounded-xl border border-[rgba(235,107,58,0.35)] bg-[rgba(235,107,58,0.1)] p-3.5 text-xs leading-relaxed text-[#F3EEE6]">
                        <p className="font-tech text-[0.58rem] uppercase tracking-[0.12em] text-[#FFAD87] mb-1">
                          Student reply · Your answer wins
                        </p>
                        “Honestly, I plan deadlines tightly, though with weekends I love staying
                        open-ended.”
                      </div>

                      {/* Stance Card snippet */}
                      <div className="rounded-xl border border-[rgba(234,180,122,0.3)] bg-[rgba(234,180,122,0.06)] p-3.5 space-y-2">
                        <p className="font-tech text-[0.58rem] uppercase tracking-[0.12em] text-[#EAB47A]">
                          Stance card · What’s behind that?
                        </p>
                        <p className="text-xs font-medium text-[#F3EEE6]">
                          “Honesty matters more than keeping the peace.”
                        </p>
                        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Preview stance position">
                          {(['agree', 'mixed', 'disagree'] as const).map((pos) => (
                            <button
                              key={pos}
                              type="button"
                              role="radio"
                              aria-checked={stancePick === pos}
                              onClick={() => setStancePick(pos)}
                              className={`min-h-[28px] rounded-full border px-2.5 py-0.5 font-tech text-[0.58rem] uppercase tracking-[0.08em] ${
                                stancePick === pos
                                  ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.18)] text-[#F3EEE6]'
                                  : 'border-[rgba(243,238,230,0.16)] text-[#A8B1BE]'
                              }`}
                            >
                              {pos}
                            </button>
                          ))}
                        </div>
                        <p className="text-[0.7rem] italic text-[#C5CDD8]">
                          “{stancePick === 'mixed'
                            ? 'Candor protects trust, though timing and grace matter too.'
                            : stancePick === 'agree'
                              ? 'Unspoken politeness turns into quiet distance later.'
                              : 'Preserving safety comes first when someone is raw.'}”
                        </p>
                      </div>
                    </div>

                    {/* Side live "What I'm understanding" card */}
                    <div className="rounded-xl border border-[rgba(243,238,230,0.14)] bg-[#080B12] p-4 flex flex-col justify-between gap-3">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-tech text-[0.6rem] uppercase tracking-[0.12em] text-[#34D1BF]">
                            What I’m understanding
                          </p>
                          {/* 7 theme constellation stars preview */}
                          <span
                            aria-label="Theme constellation progress: 2 of 7 surfaced"
                            className="inline-flex items-center gap-1"
                          >
                            {[true, true, false, false, false, false, false].map((lit, i) => (
                              <span
                                key={i}
                                aria-hidden="true"
                                className={`h-1.5 w-1.5 rounded-full ${
                                  lit ? 'bg-[#FF8552]' : 'bg-[rgba(243,238,230,0.2)]'
                                }`}
                              />
                            ))}
                          </span>
                        </div>
                        <div className="rounded-xl border border-[rgba(235,107,58,0.3)] bg-[rgba(14,19,29,0.85)] p-3 space-y-2">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-tech text-[0.58rem] uppercase text-[#6BE5D7]">
                              Communication
                            </span>
                            <span className="font-tech text-[0.56rem] text-[#A8B1BE]">
                              Editable / Removable
                            </span>
                          </div>
                          <p className="text-xs font-medium text-[#F3EEE6]">
                            User-confirmed rhythm: structured deadlines, spontaneous weekends.
                          </p>
                          <blockquote className="border-l-2 border-[#EB6B3A] pl-2.5 text-[0.7rem] italic text-[#C5CDD8]">
                            “I plan deadlines tightly, though with weekends I love staying
                            open-ended.”
                          </blockquote>
                        </div>
                        <div className="rounded-xl border border-[rgba(243,238,230,0.12)] bg-[rgba(14,19,29,0.55)] p-3 space-y-1">
                          <span className="font-tech text-[0.56rem] uppercase text-[#EAB47A]">
                            Values · Reasoned stance
                          </span>
                          <p className="text-[0.72rem] text-[#E3E7EE]">
                            Pairs direct honesty with careful timing so trust holds.
                          </p>
                        </div>
                      </div>
                      <p className="text-[0.7rem] text-[#A8B1BE]">
                        All 7 topics are skippable; sensitive topics are never pushed.
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* STEP 03: Review & explicit per-item consent */}
                {activeStage === 'review' && (
                  <motion.div
                    key="review"
                    initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-4"
                  >
                    <p className="font-editorial text-2xl text-[#F3EEE6]">
                      “Here’s what I understood.”
                    </p>
                    <div className="rounded-xl border border-[rgba(243,238,230,0.14)] bg-[#080B12] p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-tech text-[0.62rem] uppercase tracking-[0.12em] text-[#34D1BF]">
                          Under stress · Verified reflection
                        </span>
                        <span className="font-tech text-[0.6rem] text-[#EAB47A]">
                          Private by default
                        </span>
                      </div>
                      <p className="text-sm text-[#F3EEE6]">
                        Takes thirty quiet minutes walking outside before talking things through.
                      </p>
                      <blockquote className="border-l-2 border-[#EB6B3A] pl-3 text-xs italic text-[#C5CDD8]">
                        “When midterms pile up I need thirty quiet minutes alone to untangle the
                        stack before talking.”
                      </blockquote>

                      <div className="grid sm:grid-cols-2 gap-2 pt-2">
                        <button
                          type="button"
                          aria-pressed={itemVis === 'matching_only'}
                          onClick={() => setItemVis('matching_only')}
                          className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-left text-xs transition-colors ${
                            itemVis === 'matching_only'
                              ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.14)] text-[#F3EEE6]'
                              : 'border-[rgba(243,238,230,0.14)] text-[#A8B1BE]'
                          }`}
                        >
                          ● Used for matching only
                        </button>
                        <button
                          type="button"
                          aria-pressed={itemVis === 'quotable'}
                          onClick={() => setItemVis('quotable')}
                          className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-left text-xs transition-colors ${
                            itemVis === 'quotable'
                              ? 'border-[#EB6B3A] bg-[rgba(235,107,58,0.16)] text-[#F3EEE6]'
                              : 'border-[rgba(243,238,230,0.14)] text-[#A8B1BE]'
                          }`}
                        >
                          ○ Can be quoted to a match
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-[#C5CDD8]">
                      Currently set to{' '}
                      <strong className="text-[#F3EEE6]">
                        {itemVis === 'matching_only'
                          ? 'Matching only (matches only see a grounded paraphrase)'
                          : 'Can be quoted (exact sentence appears behind a “from your answers” chip)'}
                      </strong>
                      .
                    </p>
                  </motion.div>
                )}

                {/* STEP 04: Hold-to-confirm & Top-3 Horizon rise */}
                {activeStage === 'discovery' && (
                  <motion.div
                    key="discovery"
                    initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[rgba(235,107,58,0.34)] bg-[rgba(235,107,58,0.08)] p-4">
                      <div>
                        <p className="font-tech text-[0.62rem] uppercase tracking-[0.12em] text-[#FFAD87]">
                          Consequential confirmation
                        </p>
                        <p className="mt-0.5 text-xs text-[#F3EEE6]">
                          “This uses 1 of your 2 discoveries. Next one opens after 12 months.”
                        </p>
                      </div>

                      <button
                        type="button"
                        onPointerDown={startHoldPreview}
                        onPointerUp={stopHoldPreview}
                        onPointerLeave={stopHoldPreview}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            startHoldPreview();
                          }
                        }}
                        className="relative min-h-[42px] overflow-hidden rounded-full bg-[#EB6B3A] px-4 py-1.5 text-xs font-semibold text-[#07090F]"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-0 left-0 bg-[rgba(243,238,230,0.35)]"
                          style={{ width: `${holdPct}%` }}
                        />
                        <span className="relative">
                          {holdComplete
                            ? '3 matches surfaced · Tap to reset'
                            : holding
                              ? 'Keep holding…'
                              : 'Hold to discover'}
                        </span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {[
                        {
                          title: 'Shared Ground Lead · CS & Philosophy',
                          why: 'Converges on intellectual humility and mechanistic interpretability.',
                          hue: '#EB6B3A',
                        },
                        {
                          title: 'Complementary Lead · Design & Social Innovation',
                          why: 'Brings prototyping fluency paired with patient listening habits.',
                          hue: '#34D1BF',
                        },
                        {
                          title: 'Practical Fit Lead · Applied Systems',
                          why: 'Aligned weekday evening library hours and mutual project focus.',
                          hue: '#EAB47A',
                        },
                      ].map((item, idx) => (
                        <motion.div
                          key={item.title}
                          animate={{
                            opacity: holdComplete ? 1 : 0.78,
                            y: 0,
                          }}
                          transition={{
                            duration: 0.4,
                            delay: reducedMotion ? 0 : idx * 0.08,
                          }}
                          className="rounded-xl border border-[rgba(243,238,230,0.14)] bg-[#080B12] p-3.5 flex items-start justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm font-medium text-[#F3EEE6]">{item.title}</p>
                            <p className="mt-0.5 text-xs text-[#A8B1BE]">{item.why}</p>
                          </div>
                          <span
                            aria-hidden="true"
                            className="mt-1 h-2.5 w-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: item.hue }}
                          />
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Subtle scroll sentinels driving sticky steps cleanly on desktop */}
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
