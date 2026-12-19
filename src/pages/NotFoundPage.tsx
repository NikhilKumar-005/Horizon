import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TopographicLayer } from '@/components/ui/TopographicLayer';
import { useDeviceCapabilities } from '@/lib/useDeviceCapabilities';

export const NotFoundPage: React.FC = () => {
  const { reducedMotion } = useDeviceCapabilities();

  useEffect(() => {
    document.title = 'Page Not Found · HORIZON';
  }, []);

  return (
    <div className="relative min-h-screen bg-[#07090F] text-[#F3EEE6] flex flex-col justify-between overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 40% at 50% 56%, rgba(235, 107, 58, 0.16), rgba(52, 209, 191, 0.06) 44%, #07090F 74%), linear-gradient(180deg, #07090F 0%, #0D121D 60%, #06080E 100%)',
        }}
      />
      <TopographicLayer reducedMotion={reducedMotion} />

      <header className="relative z-10 px-6 pt-7 sm:px-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-[#F3EEE6] no-underline min-h-[40px]"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#EB6B3A] shadow-[0_0_12px_rgba(235,107,58,0.65)]" />
          <span className="font-tech text-xs uppercase tracking-[0.22em]">HORIZON</span>
        </Link>
      </header>

      <main className="relative z-10 mx-auto max-w-[680px] px-6 py-16 text-center">
        <p className="font-tech text-xs uppercase tracking-[0.18em] text-[#EAB47A]">
          404 · Past the Mapped Horizon
        </p>
        <h1
          className="font-editorial mt-3 text-[#F3EEE6]"
          style={{
            fontSize: 'clamp(2.4rem, 5vw, 3.8rem)',
            lineHeight: 1.03,
            letterSpacing: '-0.02em',
          }}
        >
          Nothing is waiting on this coordinate.
        </h1>
        <p className="mx-auto mt-4 max-w-[46ch] text-base leading-relaxed text-[#C5CDD8]">
          The route you followed doesn’t exist or may have moved. Head back to the overview or enter
          the live fictional student sandbox directly.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            to="/demo"
            className="min-h-[48px] inline-flex items-center justify-center rounded-full bg-[#F3EEE6] px-7 py-2.5 text-sm font-semibold text-[#07090F] no-underline transition-colors hover:bg-[#FF8552]"
          >
            Try the live demo →
          </Link>
          <Link
            to="/"
            className="min-h-[48px] inline-flex items-center justify-center rounded-full border border-[rgba(243,238,230,0.22)] px-6 py-2.5 text-sm font-medium text-[#C5CDD8] no-underline transition-colors hover:border-[#34D1BF] hover:text-[#F3EEE6]"
          >
            Return home
          </Link>
        </div>
      </main>

      <footer className="relative z-10 px-6 pb-8 text-center font-tech text-[0.7rem] text-[#7C8798]">
        HORIZON · Concept in development · Fictional sandbox demo available
      </footer>
    </div>
  );
};
