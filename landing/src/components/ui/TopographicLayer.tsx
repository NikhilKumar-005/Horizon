import React, { useEffect, useRef } from 'react';

interface TopographicLayerProps {
  reducedMotion: boolean;
}

export const TopographicLayer: React.FC<TopographicLayerProps> = ({ reducedMotion }) => {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;

    const updateOffset = () => {
      const el = layerRef.current;
      if (el) {
        const y = window.scrollY * -0.045;
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      }
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateOffset);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden opacity-45"
    >
      <div
        ref={layerRef}
        className="absolute -top-16 -bottom-16 inset-x-0 will-change-transform"
      >
        <svg
          className="h-full w-full"
          viewBox="0 0 1440 1000"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <g stroke="rgba(243, 238, 230, 0.055)" strokeWidth="0.9">
            <path d="M-80 490 Q 380 410, 740 465 T 1540 445" />
            <path d="M-90 545 Q 340 450, 725 510 T 1540 492" />
            <path d="M-100 605 Q 360 500, 760 562 T 1560 548" />
            <path d="M-110 672 Q 410 565, 795 628 T 1560 612" />
            <path d="M-60 742 Q 430 638, 825 700 T 1560 690" />
            <path d="M210 1020 C 420 790, 990 770, 1280 1020" strokeOpacity="0.45" />
            <path d="M90 1020 C 370 725, 1050 705, 1390 1020" strokeOpacity="0.35" />
          </g>
          <path
            d="M0 442 Q 720 422, 1440 442"
            stroke="rgba(235, 107, 58, 0.14)"
            strokeWidth="1"
            strokeDasharray="3 9"
          />
        </svg>
      </div>
      <div className="horizon-grain absolute inset-0" />
    </div>
  );
};
