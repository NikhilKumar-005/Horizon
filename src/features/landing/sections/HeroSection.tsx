import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MagneticButton } from '@/components/ui/MagneticButton';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  heroProgressRef: React.MutableRefObject<number>;
  onOpenWaitlist: () => void;
  isFinePointer: boolean;
  reducedMotion: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  heroProgressRef,
  onOpenWaitlist,
  isFinePointer,
  reducedMotion,
}) => {
  const pinSectionRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const stageTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reducedMotion || !pinSectionRef.current) {
      heroProgressRef.current = 0.72;
      return;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: pinSectionRef.current,
        start: 'top top',
        end: '+=185%',
        pin: true,
        pinSpacing: true,
        scrub: 0.9,
        onUpdate: (self) => {
          heroProgressRef.current = self.progress;
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, self.progress)})`;
          }
          if (stageTextRef.current) {
            if (self.progress < 0.28) {
              stageTextRef.current.textContent = 'TWO NODES · DISTANT HORIZON';
            } else if (self.progress < 0.76) {
              stageTextRef.current.textContent = 'DRAWING A THREAD OF FIT';
            } else {
              stageTextRef.current.textContent = 'SHARED HORIZON GLOW';
            }
          }
        },
      });
    }, pinSectionRef);

    return () => {
      ctx.revert();
    };
  }, [heroProgressRef, reducedMotion]);

  return (
    <section
      id="hero"
      ref={pinSectionRef}
      aria-label="Introduction"
      className="relative z-10 flex min-h-[100svh] w-full flex-col justify-end pb-7 pt-24 sm:pb-14 lg:pb-16"
    >
      <div className="mx-auto flex w-full max-w-[1380px] flex-col gap-8 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-12">
        {/* Asymmetric lower-left studio typography block leaving center-right horizon & nodes open */}
        <div className="max-w-[33.5rem]">
          <div
            className="fade-soft is-revealed mb-4 flex items-center gap-2.5 text-[0.6875rem] sm:text-[0.75rem] uppercase tracking-[0.11em] sm:tracking-[0.18em] text-[#A8B1BE]"
            style={{ '--reveal-delay': '0.04s' } as React.CSSProperties}
          >
            <span className="h-[1px] w-5 sm:w-7 bg-[#EB6B3A] shrink-0" aria-hidden="true" />
            <span className="font-tech">
              Concept in development · Non-dating · Zero scores
            </span>
          </div>

          <h1
            className="font-editorial text-[#F3EEE6]"
            style={{
              fontSize: 'clamp(2.65rem, 5.2vw, 4.85rem)',
              lineHeight: 0.96,
              letterSpacing: '-0.024em',
            }}
          >
            <span className="mask-line-outer">
              <span
                className="mask-line-inner is-revealed"
                style={{ '--reveal-delay': '0.08s' } as React.CSSProperties}
              >
                Meet the people
              </span>
            </span>
            <span className="mask-line-outer">
              <span
                className="mask-line-inner is-revealed italic text-[#F3EEE6]"
                style={{ '--reveal-delay': '0.14s' } as React.CSSProperties}
              >
                you’d never have found.
              </span>
            </span>
          </h1>

          <p
            className="fade-soft is-revealed mt-5 max-w-[46ch] text-[1.02rem] sm:text-[1.1rem] leading-[1.6] text-[#C5CDD8]"
            style={{ '--reveal-delay': '0.18s' } as React.CSSProperties}
          >
            HORIZON combines a short tendencies test with a real conversation so you describe
            yourself in your own words, then explains why a connection could work.
          </p>

          <div
            className="fade-soft is-revealed mt-7 space-y-3"
            style={{ '--reveal-delay': '0.56s' } as React.CSSProperties}
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <Link
                to="/demo"
                data-cursor="expand"
                className="group min-h-[48px] inline-flex items-center gap-3 rounded-full bg-[#F3EEE6] px-6 py-3 text-[0.9375rem] font-semibold text-[#07090F] no-underline shadow-[0_12px_36px_-10px_rgba(235,107,58,0.45)] transition-colors hover:bg-[#FF8552]"
              >
                <span>Try the live demo</span>
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                >
                  <path
                    d="M3 8h10M9.5 4.5 13 8l-3.5 3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>

              <MagneticButton
                onClick={onOpenWaitlist}
                reducedMotion={reducedMotion}
                isFinePointer={isFinePointer}
                className="group min-h-[48px] inline-flex items-center gap-2.5 rounded-full border border-[rgba(243,238,230,0.28)] bg-[rgba(14,19,29,0.65)] px-5 py-3 text-[0.9375rem] font-medium text-[#F3EEE6] transition-colors hover:border-[#34D1BF] hover:text-[#6BE5D7]"
              >
                <span>Join the early-access list</span>
              </MagneticButton>

              <a
                href="#how-it-works"
                data-cursor="expand"
                className="group min-h-[48px] inline-flex items-center gap-2 border-b border-[rgba(243,238,230,0.3)] px-1 py-2 text-[0.9375rem] font-medium text-[#F3EEE6] transition-colors hover:border-[#34D1BF] hover:text-[#34D1BF]"
              >
                <span>See how it works</span>
                <svg
                  aria-hidden="true"
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  className="transition-transform duration-300 group-hover:translate-y-0.5"
                >
                  <path
                    d="M7 2.5v9M3.5 8 7 11.5 10.5 8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.35"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#A8B1BE]">
              <span className="rounded-full border border-[rgba(234,180,122,0.4)] bg-[rgba(234,180,122,0.1)] px-2.5 py-0.5 font-tech text-[0.65rem] uppercase tracking-[0.12em] text-[#EAB47A]">
                Sandbox · fictional students
              </span>
              <span>Demo is playable now. No signup.</span>
            </div>
          </div>
        </div>

        {/* Minimal right-hand horizon telemetry indicator during 2-screen pin */}
        <div
          className="fade-soft is-revealed flex flex-row items-center justify-between gap-4 border-t border-[rgba(243,238,230,0.14)] pt-4 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0 lg:pb-1"
          style={{ '--reveal-delay': '0.68s' } as React.CSSProperties}
        >
          <div className="flex items-center gap-3 text-[0.72rem] uppercase tracking-[0.16em] text-[#A8B1BE]">
            <span className="inline-block h-2 w-2 rounded-full bg-[#EB6B3A]" aria-hidden="true" />
            <span ref={stageTextRef} className="font-tech">
              {reducedMotion ? 'SHARED HORIZON GLOW' : 'TWO NODES · DISTANT HORIZON'}
            </span>
            <span className="inline-block h-2 w-2 rounded-full bg-[#34D1BF]" aria-hidden="true" />
          </div>

          <div className="flex items-center gap-3">
            <span className="font-tech text-[0.7rem] tracking-[0.12em] text-[#7C8798]">
              {reducedMotion ? 'STATIC VIEW' : 'SCROLL HORIZON'}
            </span>
            <div
              className="relative h-[2px] w-24 overflow-hidden bg-[rgba(243,238,230,0.16)]"
              aria-hidden="true"
            >
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left bg-gradient-to-r from-[#EB6B3A] via-[#EAB47A] to-[#34D1BF]"
                style={{
                  transform: reducedMotion ? 'scaleX(0.72)' : 'scaleX(0.05)',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
