import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { TopographicLayer } from '@/components/ui/TopographicLayer';
import { useDeviceCapabilities } from '@/lib/useDeviceCapabilities';
import { useDemoStore } from '@/lib/demoStore';
import { IntroProgressHorizon, type IntroSlideMeta } from '@/features/intro/IntroProgressHorizon';
import {
  IntroSlide1Visual,
  IntroSlide2Visual,
  IntroSlide3Visual,
} from '@/features/intro/IntroSlideVisualsA';
import {
  IntroSlide4Visual,
  IntroSlide5Visual,
  IntroSlide6Visual,
} from '@/features/intro/IntroSlideVisualsB';

const HeroCanvas = lazy(() => import('@/features/landing/three/HeroCanvas'));

interface IntroSlideDef extends IntroSlideMeta {
  lines: [string, string?];
  body: string;
  tip?: string;
}

const SLIDES: readonly IntroSlideDef[] = [
  {
    num: '01',
    shortLabel: 'The sandbox',
    title: 'You’re entering a sandbox.',
    lines: ['You’re entering', 'a sandbox.'],
    body: 'Fictional students at Horizon Demo University — nothing is saved, nothing is shared, and the session resets cleanly.',
  },
  {
    num: '02',
    shortLabel: 'Pick or build',
    title: 'Pick a student, or be yourself.',
    lines: ['Pick a student,', 'or be yourself.'],
    body: 'Step into six distinct perspectives or take 60 seconds to build your own path.',
    tip: 'Sam has only answered the test — watch what HORIZON does with so little.',
  },
  {
    num: '03',
    shortLabel: 'Three acts',
    title: 'Three acts, in your own words.',
    lines: ['Three acts,', 'in your own words.'],
    body: 'Sketch your tendencies and correct any bar → talk with The Guide → set matching-only or quotable per insight.',
  },
  {
    num: '04',
    shortLabel: 'Discoveries',
    title: 'Discoveries and matches.',
    lines: ['Discoveries', 'and matches.'],
    body: 'Press and hold to spend 1 of 2 discovery opportunities; three explained matches rise across the horizon with zero percentages.',
    tip: 'Every claim carries a “from your answers” chip, and a demo reset is always available.',
  },
  {
    num: '05',
    shortLabel: 'Poke at it',
    title: 'Poke at it.',
    lines: ['Poke at it.'],
    body: 'Flip an answer in the What-If Lab to watch your top three shift, chat with a badged simulated persona, or turn on Tour mode.',
  },
  {
    num: '06',
    shortLabel: 'Reality check',
    title: 'What’s real, what’s simulated, what’s planned.',
    lines: ['What’s real, what’s', 'simulated, what’s planned.'],
    body: 'An honest map of what runs live today versus what remains sandboxed for this preview.',
  },
];

function resolveSafeNextPath(raw: string | null): string {
  if (!raw) return '/demo';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return '/demo';
  if (trimmed === '/demo/intro') return '/demo';
  return trimmed;
}

function getSlideMotion(idx: number, reducedMotion: boolean) {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: 0.14 },
    };
  }
  const variants = [
    { initial: { opacity: 0, clipPath: 'inset(0 0 12% 0)' }, animate: { opacity: 1, clipPath: 'inset(0 0 0% 0)' }, exit: { opacity: 0, y: -12 } },
    { initial: { opacity: 0, clipPath: 'inset(0 10% 0 0)' }, animate: { opacity: 1, clipPath: 'inset(0 0% 0 0)' }, exit: { opacity: 0, x: -18 } },
    { initial: { opacity: 0, scale: 0.97 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 1.01 } },
    { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, clipPath: 'inset(10% 0 0 0)' } },
    { initial: { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -20 } },
    { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 } },
  ];
  const pick = variants[idx % variants.length];
  return {
    ...pick,
    transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] as const },
  };
}

export const DemoIntroPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isMobile, isFinePointer, reducedMotion } = useDeviceCapabilities();

  const isReplay = searchParams.get('replay') === '1';
  const nextTarget = resolveSafeNextPath(searchParams.get('next'));

  const judgeMode = useDemoStore((s) => s.judgeMode);
  const markIntroSeen = useDemoStore((s) => s.markIntroSeen);
  const toggleJudgeMode = useDemoStore((s) => s.toggleJudgeMode);

  const [slideIdx, setSlideIdx] = useState(0);
  const [tourOn, setTourOn] = useState(() => (isReplay ? judgeMode : true));
  const [mountCanvas, setMountCanvas] = useState(false);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasInteractedRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const heroProgressRef = useRef(0.32);
  const heroOpacityRef = useRef(0.75);
  const dawnProgressRef = useRef(0.08);
  const dimFieldRef = useRef(0.08);
  const mouseRef = useRef({ x: 0, y: 0 });

  const current = SLIDES[slideIdx];
  const isLast = slideIdx === SLIDES.length - 1;

  useEffect(() => {
    document.title = 'How this demo works | HORIZON';
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => setMountCanvas(true), isMobile ? 380 : 140);
    return () => window.clearTimeout(id);
  }, [isMobile]);

  useEffect(() => {
    if (reducedMotion || !isFinePointer) return;
    const onMove = (e: PointerEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion, isFinePointer]);

  // Gently advance the shared WebGL horizon progression as slides move 1 -> 6
  useEffect(() => {
    const t = slideIdx / Math.max(SLIDES.length - 1, 1);
    heroProgressRef.current = 0.28 + t * 0.62;
    dawnProgressRef.current = 0.06 + t * 0.56;
  }, [slideIdx]);

  // Defer preloading the demo picker chunk until the visitor reaches Slide 6
  useEffect(() => {
    if (slideIdx === SLIDES.length - 1) {
      void import('@/pages/DemoAccountPickerPage');
    }
  }, [slideIdx]);

  useEffect(() => {
    if (!hasInteractedRef.current) return;
    const id = window.requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(id);
  }, [slideIdx]);

  const goToSlide = useCallback((nextIdx: number) => {
    const clamped = Math.max(0, Math.min(SLIDES.length - 1, nextIdx));
    hasInteractedRef.current = true;
    setSlideIdx(clamped);
  }, []);

  const handleSkipIntro = useCallback(() => {
    markIntroSeen(true);
    if (!isReplay) toggleJudgeMode(false);
    navigate(nextTarget);
  }, [markIntroSeen, isReplay, toggleJudgeMode, navigate, nextTarget]);

  const handleEnterSandbox = useCallback(
    (forceTourMode?: boolean) => {
      const chosenTour = typeof forceTourMode === 'boolean' ? forceTourMode : tourOn;
      markIntroSeen(true);
      toggleJudgeMode(chosenTour);
      navigate(nextTarget);
    },
    [markIntroSeen, toggleJudgeMode, tourOn, navigate, nextTarget]
  );

  // Keyboard navigation: Left/Right arrows + Space/Enter to advance (Esc never skips)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (!isLast) goToSlide(slideIdx + 1);
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (slideIdx > 0) goToSlide(slideIdx - 1);
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          target.closest('button, a, input, textarea, select, [role="switch"]')
        ) {
          return;
        }
        e.preventDefault();
        if (!isLast) {
          goToSlide(slideIdx + 1);
        } else {
          handleEnterSandbox();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slideIdx, isLast, goToSlide, handleEnterSandbox]);

  const onTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0 && !isLast) goToSlide(slideIdx + 1);
      if (dx > 0 && slideIdx > 0) goToSlide(slideIdx - 1);
    }
  };

  const motionCfg = getSlideMotion(slideIdx, reducedMotion);

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="relative min-h-[100svh] bg-[#07090F] text-[#F3EEE6] flex flex-col justify-between overflow-x-clip"
    >
      {/* Atmospheric backdrop & lightweight WebGL horizon scene */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 45% at 50% 54%, rgba(235, 107, 58, 0.2), rgba(52, 209, 191, 0.08) 42%, #07090F 74%), linear-gradient(180deg, #07090F 0%, #0D121D 56%, #06080E 100%)',
        }}
      />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 opacity-85">
        {mountCanvas && (
          <Suspense fallback={null}>
            <HeroCanvas
              heroProgressRef={heroProgressRef}
              heroOpacityRef={heroOpacityRef}
              dawnProgressRef={dawnProgressRef}
              dimFieldRef={dimFieldRef}
              mouseRef={mouseRef}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              lightweight
            />
          </Suspense>
        )}
      </div>
      <TopographicLayer reducedMotion={reducedMotion} />
      <div aria-hidden="true" className="horizon-grain fixed inset-0 z-[1]" />

      {/* Top Header */}
      <header className="relative z-20 mx-auto flex w-full max-w-[1320px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
        <div className="flex items-center gap-3">
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 28 28">
            <line x1="2" y1="18.5" x2="26" y2="18.5" stroke="rgba(243,238,230,0.34)" strokeWidth="1.2" />
            <path d="M6.5 18.5a7.5 7.5 0 0 1 15 0" fill="none" stroke="#EB6B3A" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="9.2" cy="14" r="1.9" fill="#EB6B3A" />
            <circle cx="18.8" cy="14" r="1.9" fill="#34D1BF" />
          </svg>
          <span className="text-sm font-semibold tracking-[0.2em] text-[#F3EEE6]">HORIZON</span>
          <span className="hidden sm:inline-block font-tech text-[0.68rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
            How this demo works
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span
            aria-live="polite"
            className="font-tech text-xs tracking-[0.14em] text-[#EAB47A]"
          >
            {current.num} / 0{SLIDES.length}
          </span>
          <button
            type="button"
            onClick={handleSkipIntro}
            className="min-h-[40px] rounded-full border border-[rgba(243,238,230,0.22)] bg-[rgba(14,19,29,0.68)] px-4 py-1.5 text-xs font-medium text-[#F3EEE6] transition-colors hover:border-[#FF8552] hover:text-[#FF8552]"
          >
            Skip intro
          </button>
        </div>
      </header>

      {/* Main Slide Frame */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-1 flex-col justify-center px-5 py-4 sm:px-8 lg:px-12 pb-24 sm:pb-6">
        <AnimatePresence mode="wait">
          <motion.section
            key={current.num}
            aria-label={`Slide ${current.num} of ${SLIDES.length}: ${current.shortLabel}`}
            initial={motionCfg.initial}
            animate={motionCfg.animate}
            exit={motionCfg.exit}
            transition={motionCfg.transition}
            className="w-full"
          >
            {isLast ? (
              <div className="space-y-6">
                <div className="max-w-[46rem]">
                  <p className="font-tech text-[0.72rem] uppercase tracking-[0.18em] text-[#EAB47A]">
                    {current.num} · {current.shortLabel}
                  </p>
                  <h1
                    ref={headingRef}
                    tabIndex={-1}
                    className="font-editorial mt-2 text-[#F3EEE6] focus:outline-none"
                    style={{
                      fontSize: 'clamp(2.1rem, 4.4vw, 3.6rem)',
                      lineHeight: 1.02,
                      letterSpacing: '-0.022em',
                    }}
                  >
                    {current.lines.map((line, i) => (
                      <span key={line} className="mask-line-outer">
                        <span
                          className={`mask-line-inner is-revealed ${i === 1 ? 'italic text-[#34D1BF]' : ''}`}
                          style={{ '--reveal-delay': `${0.05 + i * 0.08}s` } as React.CSSProperties}
                        >
                          {line}
                        </span>
                      </span>
                    ))}
                  </h1>
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#C5CDD8]">
                    {current.body}
                  </p>
                </div>

                <IntroSlide6Visual active={isLast} reducedMotion={reducedMotion} />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.86)] p-4 sm:p-5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={tourOn}
                      onClick={() => setTourOn((v) => !v)}
                      className={`min-h-[40px] inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                        tourOn
                          ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.16)] text-[#F3EEE6]'
                          : 'border-[rgba(243,238,230,0.2)] text-[#A8B1BE]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${
                          tourOn ? 'bg-[#34D1BF] shadow-[0_0_8px_#34D1BF]' : 'bg-[#7C8798]'
                        }`}
                      />
                      <span>Turn on Tour mode</span>
                      <span className="font-tech text-[0.6rem] uppercase text-[#6BE5D7]">
                        {tourOn ? 'ON' : 'OFF'}
                      </span>
                    </button>
                    <span className="hidden md:inline text-xs text-[#A8B1BE]">
                      5-step highlights + 6-stage “Under the hood” panel
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleEnterSandbox(false)}
                      className="min-h-[42px] px-2 text-xs font-medium text-[#C5CDD8] underline underline-offset-4 hover:text-[#F3EEE6]"
                    >
                      Skip the tour, just explore
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEnterSandbox()}
                      className="min-h-[46px] inline-flex items-center gap-2 rounded-full bg-[#F3EEE6] px-6 py-2.5 text-sm font-semibold text-[#07090F] shadow-[0_12px_32px_-8px_rgba(235,107,58,0.5)] transition-colors hover:bg-[#FF8552]"
                    >
                      <span>Enter the sandbox →</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-center">
                {/* Visual sits FIRST on mobile (order-1), right column on desktop (lg:order-2) */}
                <div className="order-1 lg:order-2 lg:col-span-7">
                  {slideIdx === 0 && <IntroSlide1Visual active={slideIdx === 0} reducedMotion={reducedMotion} />}
                  {slideIdx === 1 && <IntroSlide2Visual active={slideIdx === 1} reducedMotion={reducedMotion} />}
                  {slideIdx === 2 && <IntroSlide3Visual active={slideIdx === 2} reducedMotion={reducedMotion} />}
                  {slideIdx === 3 && <IntroSlide4Visual active={slideIdx === 3} reducedMotion={reducedMotion} />}
                  {slideIdx === 4 && <IntroSlide5Visual active={slideIdx === 4} reducedMotion={reducedMotion} />}
                </div>

                <div className="order-2 lg:order-1 lg:col-span-5 space-y-5">
                  <p className="font-tech text-[0.72rem] uppercase tracking-[0.18em] text-[#EAB47A]">
                    {current.num} · {current.shortLabel}
                  </p>
                  <h1
                    ref={headingRef}
                    tabIndex={-1}
                    className="font-editorial text-[#F3EEE6] focus:outline-none"
                    style={{
                      fontSize: 'clamp(2.25rem, 4.6vw, 3.85rem)',
                      lineHeight: 0.99,
                      letterSpacing: '-0.024em',
                    }}
                  >
                    {current.lines.map((line, i) => (
                      <span key={line} className="mask-line-outer">
                        <span
                          className={`mask-line-inner is-revealed ${i === 1 ? 'italic text-[#FF8552]' : ''}`}
                          style={{ '--reveal-delay': `${0.06 + i * 0.08}s` } as React.CSSProperties}
                        >
                          {line}
                        </span>
                      </span>
                    ))}
                  </h1>

                  <p className="max-w-[44ch] text-base sm:text-[1.06rem] leading-[1.6] text-[#C5CDD8]">
                    {current.body}
                  </p>

                  {current.tip && (
                    <p className="border-l-2 border-[#34D1BF] pl-3.5 text-sm leading-relaxed text-[#E3E7EE]">
                      {current.tip}
                    </p>
                  )}
                </div>
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </main>

      {/* Bottom Progress Horizon + Back/Next Controls (sticky thumb bar on mobile) */}
      <footer className="fixed bottom-0 inset-x-0 sm:static z-20 border-t border-[rgba(243,238,230,0.1)] bg-[rgba(7,9,15,0.92)] sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col sm:flex-row items-center justify-between gap-2 sm:gap-4 px-4 py-3 sm:px-8 sm:py-5 lg:px-12">
          <div className="hidden sm:block sm:flex-1">
            <IntroProgressHorizon
              slides={SLIDES}
              activeIndex={slideIdx}
              onSelectSlide={goToSlide}
              reducedMotion={reducedMotion}
            />
          </div>

          <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-3 shrink-0">
            <button
              type="button"
              disabled={slideIdx === 0}
              onClick={() => goToSlide(slideIdx - 1)}
              className="min-h-[44px] rounded-full border border-[rgba(243,238,230,0.2)] px-5 py-2 text-xs sm:text-sm text-[#C5CDD8] transition-colors hover:border-[#F3EEE6] hover:text-[#F3EEE6] disabled:opacity-35"
            >
              ← Back
            </button>

            <span className="sm:hidden font-tech text-[0.68rem] text-[#A8B1BE]">
              Swipe to navigate
            </span>

            {!isLast ? (
              <button
                type="button"
                onClick={() => goToSlide(slideIdx + 1)}
                className="min-h-[44px] rounded-full bg-[#F3EEE6] px-6 py-2 text-xs sm:text-sm font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552]"
              >
                Next →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleEnterSandbox()}
                className="sm:hidden min-h-[44px] rounded-full bg-[#F3EEE6] px-5 py-2 text-xs font-semibold text-[#07090F]"
              >
                Enter →
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};
