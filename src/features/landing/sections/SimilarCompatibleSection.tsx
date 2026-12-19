import React, { Suspense, lazy, useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { OrbsMode } from '@/features/landing/three/PhilosophyOrbsCanvas';

const PhilosophyOrbsCanvas = lazy(() => import('@/features/landing/three/PhilosophyOrbsCanvas'));

interface SimilarCompatibleSectionProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

export const SimilarCompatibleSection: React.FC<SimilarCompatibleSectionProps> = ({
  isMobile,
  reducedMotion,
}) => {
  const [mode, setMode] = useState<OrbsMode>('complementary');
  const [proximity, setProximity] = useState(0.72);
  const [dragging, setDragging] = useState(false);
  const [mountCanvas, setMountCanvas] = useState(false);
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; startProx: number } | null>(null);
  const sliderId = useId();

  useEffect(() => {
    const el = stageWrapRef.current;
    if (!el) return;
    if (window.location.hash === '#philosophy') {
      setMountCanvas(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setMountCanvas(true);
          io.disconnect();
        }
      },
      { rootMargin: '900px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = { x: e.clientX, startProx: proximity };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const next = Math.min(1, Math.max(0, dragStartRef.current.startProx + dx / 180));
    setProximity(next);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
    dragStartRef.current = null;
  };

  const statusLine =
    mode === 'clashing'
      ? proximity > 0.45
        ? 'Shared hobbies, misaligned values — forcing proximity meets resistance.'
        : 'Surface similarity can still orbit safely at a polite distance.'
      : proximity > 0.62
        ? 'Faceted restraint meets fluid openness — converging into one steady third light.'
        : 'Drag the canvas or slider right to bring distinct natures within reach.';

  return (
    <section
      id="philosophy"
      aria-labelledby="philosophy-heading"
      className="relative z-10 border-t border-[rgba(243,238,230,0.1)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Interactive R3F Orbs Stage */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(10,14,22,0.72)]">
              <div
                ref={stageWrapRef}
                data-cursor="drag"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                className="relative h-[320px] sm:h-[390px] w-full touch-pan-y select-none cursor-grab active:cursor-grabbing"
              >
                {mountCanvas ? (
                  <Suspense
                    fallback={
                      <div className="flex h-full items-center justify-center font-tech text-xs text-[#A8B1BE]">
                        Preparing interactive geometry…
                      </div>
                    }
                  >
                    <PhilosophyOrbsCanvas
                      proximity={proximity}
                      mode={mode}
                      isMobile={isMobile}
                      reducedMotion={reducedMotion}
                    />
                  </Suspense>
                ) : (
                  <div className="flex h-full items-center justify-center font-tech text-xs text-[#A8B1BE]">
                    Scroll to activate interactive field…
                  </div>
                )}

                <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between text-[0.72rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
                  <span className="font-tech flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#EB6B3A]" aria-hidden="true" />
                    Faceted · Structured
                  </span>
                  <span className="font-tech flex items-center gap-2">
                    Fluid · Expressive
                    <span className="h-2 w-2 rounded-full bg-[#34D1BF]" aria-hidden="true" />
                  </span>
                </div>

                <div className="pointer-events-none absolute bottom-3 left-4 font-tech text-[0.6875rem] uppercase tracking-[0.14em] text-[#7C8798]">
                  Drag horizontally across canvas
                </div>
              </div>

              {/* Accessible Controls below canvas */}
              <div className="border-t border-[rgba(243,238,230,0.1)] px-4 py-4 sm:px-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div role="radiogroup" aria-label="Compatibility dynamic" className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={mode === 'complementary'}
                    onClick={() => setMode('complementary')}
                    className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                      mode === 'complementary'
                        ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.12)] text-[#F3EEE6]'
                        : 'border-[rgba(243,238,230,0.16)] text-[#A8B1BE] hover:text-[#F3EEE6]'
                    }`}
                  >
                    Different, complementary
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={mode === 'clashing'}
                    onClick={() => setMode('clashing')}
                    className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                      mode === 'clashing'
                        ? 'border-[#EB6B3A] bg-[rgba(235,107,58,0.12)] text-[#F3EEE6]'
                        : 'border-[rgba(243,238,230,0.16)] text-[#A8B1BE] hover:text-[#F3EEE6]'
                    }`}
                  >
                    Same hobbies, clashing values
                  </button>
                </div>

                <div className="flex items-center gap-3 min-w-[11rem]">
                  <label htmlFor={sliderId} className="font-tech text-xs text-[#A8B1BE] whitespace-nowrap">
                    Closeness
                  </label>
                  <input
                    id={sliderId}
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(proximity * 100)}
                    onChange={(e) => setProximity(Number(e.target.value) / 100)}
                    className="h-6 w-full accent-[#EB6B3A] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Editorial Thesis Copy */}
          <div className="lg:col-span-5">
            <p className="font-tech text-[0.75rem] uppercase tracking-[0.18em] text-[#A8B1BE]">
              03 · Similar vs. Compatible
            </p>
            <h2
              id="philosophy-heading"
              className="font-editorial mt-4 text-[#F3EEE6]"
              style={{
                fontSize: 'clamp(2.2rem, 4.2vw, 3.6rem)',
                lineHeight: 1.02,
                letterSpacing: '-0.02em',
              }}
            >
              Similarity feels easy.{' '}
              <span className="italic text-[#34D1BF]">Complementarity lasts.</span>
            </h2>

            <p className="mt-5 text-[1.03rem] leading-[1.65] text-[#C5CDD8]">
              “Similarity creates familiarity, but compatibility can also emerge through
              complementary differences.” Two students with identical playlists can still collide
              when deadlines compress or values diverge.
            </p>

            <motion.div
              key={statusLine}
              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 flex items-start gap-3 border-t border-[rgba(243,238,230,0.14)] pt-4 text-sm text-[#F3EEE6]"
            >
              <span
                aria-hidden="true"
                className="mt-1.5 h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: mode === 'complementary' ? '#34D1BF' : '#EB6B3A' }}
              />
              <span>{statusLine}</span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
