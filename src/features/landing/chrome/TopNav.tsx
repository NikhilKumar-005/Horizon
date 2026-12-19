import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MagneticButton } from '@/components/ui/MagneticButton';

interface TopNavProps {
  onOpenWaitlist: () => void;
  dialogOpen: boolean;
  isFinePointer: boolean;
  reducedMotion: boolean;
}

export const TopNav: React.FC<TopNavProps> = ({
  onOpenWaitlist,
  dialogOpen,
  isFinePointer,
  reducedMotion,
}) => {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 32);
      if (y > 90 && y > lastY + 4 && !dialogOpen) {
        setHidden(true);
      } else if (y < lastY - 4 || y <= 90 || dialogOpen) {
        setHidden(false);
      }
      lastY = y;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [dialogOpen]);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 transition-transform duration-500 focus-within:translate-y-0"
      style={{
        transform: hidden && !reducedMotion ? 'translate3d(0, -105%, 0)' : 'translate3d(0, 0, 0)',
        transitionTimingFunction: 'var(--ease-horizon)',
      }}
    >
      <div
        className="mx-auto flex w-full max-w-[1380px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12 transition-[background-color,border-color,backdrop-filter] duration-300"
        style={{
          backgroundColor: scrolled ? 'rgba(7, 9, 15, 0.72)' : 'transparent',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(243, 238, 230, 0.08)' : '1px solid transparent',
        }}
      >
        <a
          href="#hero"
          className="group flex items-center gap-3 text-[var(--dawn-paper)] no-underline min-h-[44px] shrink-0"
          aria-label="HORIZON home"
        >
          <svg
            aria-hidden="true"
            width="28"
            height="28"
            viewBox="0 0 28 28"
            className="shrink-0"
          >
            <line
              x1="2"
              y1="18.5"
              x2="26"
              y2="18.5"
              stroke="rgba(243,238,230,0.34)"
              strokeWidth="1.2"
            />
            <path
              d="M6.5 18.5a7.5 7.5 0 0 1 15 0"
              fill="none"
              stroke="#EB6B3A"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="9.2" cy="14" r="1.9" fill="#EB6B3A" />
            <circle cx="18.8" cy="14" r="1.9" fill="#34D1BF" />
          </svg>
          <span className="flex items-baseline gap-2.5 whitespace-nowrap">
            <span className="text-[0.9375rem] font-semibold tracking-[0.2em] text-[#F3EEE6]">
              HORIZON
            </span>
            <span className="font-tech hidden xl:inline-block text-[0.7rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
              Concept · Sandbox demo
            </span>
          </span>
        </a>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-6 whitespace-nowrap">
          <a
            href="#how-it-works"
            className="text-sm text-[#A8B1BE] hover:text-[#F3EEE6] transition-colors py-2 min-h-[44px] inline-flex items-center whitespace-nowrap"
          >
            How it works
          </a>
          <a
            href="#engine"
            className="text-sm text-[#A8B1BE] hover:text-[#F3EEE6] transition-colors py-2 min-h-[44px] inline-flex items-center whitespace-nowrap"
          >
            Engine
          </a>
          <a
            href="#demo-accounts"
            className="text-sm text-[#A8B1BE] hover:text-[#F3EEE6] transition-colors py-2 min-h-[44px] inline-flex items-center whitespace-nowrap"
          >
            Demo accounts
          </a>
          <a
            href="#privacy"
            className="text-sm text-[#A8B1BE] hover:text-[#F3EEE6] transition-colors py-2 min-h-[44px] inline-flex items-center whitespace-nowrap"
          >
            Privacy
          </a>
          <a
            href="#faq"
            className="text-sm text-[#A8B1BE] hover:text-[#F3EEE6] transition-colors py-2 min-h-[44px] inline-flex items-center whitespace-nowrap"
          >
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <MagneticButton
            onClick={onOpenWaitlist}
            reducedMotion={reducedMotion}
            isFinePointer={isFinePointer}
            className="min-h-[44px] shrink-0 whitespace-nowrap inline-flex items-center gap-2 rounded-full border border-[rgba(243,238,230,0.24)] bg-[rgba(14,19,29,0.55)] px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-[#F3EEE6] transition-colors hover:border-[#FF8552] hover:text-[#FF8552]"
          >
            <span className="hidden sm:inline">Join the early-access list</span>
            <span className="sm:hidden">Early access</span>
          </MagneticButton>

          <Link
            to="/demo"
            className="min-h-[44px] shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-[#F3EEE6] px-3.5 sm:px-5 py-2 text-xs sm:text-sm font-semibold text-[#07090F] no-underline shadow-[0_8px_24px_-8px_rgba(235,107,58,0.4)] transition-colors hover:bg-[#FF8552]"
          >
            <span>Try the live demo</span>
          </Link>
        </div>
      </div>
    </header>
  );
};
