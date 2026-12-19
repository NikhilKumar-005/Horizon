import React from 'react';

export interface IntroSlideMeta {
  num: string;
  title: string;
  shortLabel: string;
}

interface IntroProgressHorizonProps {
  slides: readonly IntroSlideMeta[];
  activeIndex: number;
  onSelectSlide: (idx: number) => void;
  reducedMotion: boolean;
}

export const IntroProgressHorizon: React.FC<IntroProgressHorizonProps> = ({
  slides,
  activeIndex,
  onSelectSlide,
  reducedMotion,
}) => {
  const total = Math.max(slides.length - 1, 1);
  const progressPct = (activeIndex / total) * 100;

  return (
    <nav aria-label="Intro slide progress" className="w-full max-w-[680px] mx-auto px-2">
      <div className="relative flex items-center justify-between py-2.5">
        {/* Base horizon meridian hairline */}
        <div
          aria-hidden="true"
          className="absolute inset-x-3 top-1/2 -translate-y-1/2 h-[1.5px] bg-[rgba(243,238,230,0.16)]"
        />

        {/* Active illuminated horizon trace */}
        <div
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 h-[1.5px] origin-left bg-gradient-to-r from-[#EB6B3A] via-[#EAB47A] to-[#34D1BF]"
          style={{
            width: `calc((100% - 24px) * ${activeIndex / total})`,
            transition: reducedMotion ? 'none' : 'width 560ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />

        {/* Traveling ember sun indicator */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full border border-[#FFB98A] bg-[#EB6B3A] shadow-[0_0_14px_rgba(235,107,58,0.85)] z-10"
          style={{
            left: `calc(12px + (100% - 24px) * ${progressPct / 100})`,
            transition: reducedMotion ? 'none' : 'left 560ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />

        {/* 6 clickable horizon stops */}
        {slides.map((s, idx) => {
          const isCurrent = idx === activeIndex;
          const isVisited = idx < activeIndex;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => onSelectSlide(idx)}
              aria-label={`Slide ${idx + 1} of ${slides.length}: ${s.shortLabel}`}
              aria-current={isCurrent ? 'step' : undefined}
              className="group relative z-20 flex h-9 w-9 items-center justify-center rounded-full focus-visible:outline-none"
            >
              <span
                className={`h-2.5 w-2.5 rounded-full border transition-all duration-300 ${
                  isCurrent
                    ? 'scale-125 border-transparent bg-transparent'
                    : isVisited
                      ? 'border-[#34D1BF] bg-[#34D1BF]'
                      : 'border-[rgba(243,238,230,0.34)] bg-[#0E131D] group-hover:border-[#FF8552]'
                }`}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
};
