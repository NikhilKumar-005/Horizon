import React, { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MagneticButton } from '@/components/ui/MagneticButton';

gsap.registerPlugin(ScrollTrigger);

interface SunriseCtaSectionProps {
  dawnProgressRef: React.MutableRefObject<number>;
  isFinePointer: boolean;
  reducedMotion: boolean;
}

export const SunriseCtaSection: React.FC<SunriseCtaSectionProps> = ({
  dawnProgressRef,
  isFinePointer,
  reducedMotion,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const inputId = useId();
  const [email, setEmail] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    if (!sectionRef.current) return;
    if (reducedMotion) {
      dawnProgressRef.current = 0.85;
      return;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 85%',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          dawnProgressRef.current = Math.max(0.15, self.progress);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [dawnProgressRef, reducedMotion]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned)) {
      setErr('Enter your campus email address to join the early-access list.');
      return;
    }
    setErr(null);
    setJoined(true);
  };

  return (
    <section
      id="early-access"
      ref={sectionRef}
      aria-labelledby="sunrise-heading"
      className="relative z-10 py-28 sm:py-36"
    >
      {/* Soft-feathered sunrise radial warmth (zero clipped horizontal seam) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 62% 58%, rgba(235, 107, 58, 0.24), rgba(52, 209, 191, 0.06) 45%, transparent 78%)',
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 28%, black 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 28%, black 100%)',
        }}
      />

      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-[46rem]">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-tech text-[0.75rem] uppercase tracking-[0.18em] text-[#EAB47A]">
              15 · First Light · Demo &amp; Early Access
            </p>
            <span className="rounded-full border border-[rgba(52,209,191,0.4)] bg-[rgba(52,209,191,0.1)] px-2.5 py-0.5 font-tech text-[0.65rem] uppercase tracking-[0.12em] text-[#6BE5D7]">
              In the demo · Concept in development
            </span>
          </div>

          <h2
            id="sunrise-heading"
            className="font-editorial mt-5 text-[#F3EEE6]"
            style={{
              fontSize: 'clamp(2.75rem, 6.2vw, 5.5rem)',
              lineHeight: 0.98,
              letterSpacing: '-0.024em',
            }}
          >
            Your horizon is wider{' '}
            <span className="italic text-[#F3EEE6]">than your classroom.</span>
          </h2>

          <p className="mt-5 max-w-[48ch] text-[1.05rem] leading-relaxed text-[#E3E7EE]">
            Walk through the 3-act assessment and compatibility engine right now in our sandbox
            with fictional students — or leave your university email for when real campus cohorts
            open (<span className="font-tech text-xs text-[#EAB47A]">Planned</span>).
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/demo"
              className="min-h-[50px] inline-flex items-center gap-2.5 rounded-full bg-[#F3EEE6] px-6 py-3 text-sm font-semibold text-[#07090F] no-underline shadow-[0_12px_36px_-10px_rgba(235,107,58,0.5)] transition-colors hover:bg-[#FF8552]"
            >
              <span>Try the live demo</span>
              <span aria-hidden="true">→</span>
            </Link>
            <span className="font-tech text-xs text-[#C5CDD8]">
              Sandbox · fictional students · No signup
            </span>
          </div>

          {joined ? (
            <div
              role="status"
              className="mt-6 inline-flex flex-wrap items-center gap-3 rounded-2xl border border-[rgba(52,209,191,0.45)] bg-[rgba(7,9,15,0.65)] px-5 py-4"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#34D1BF]" aria-hidden="true" />
              <span className="text-sm text-[#F3EEE6]">
                Noted in this preview for <span className="font-tech">{email}</span> — no automated
                emails are sent yet while full campus launch remains Planned.
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 max-w-[34rem] border-t border-[rgba(243,238,230,0.14)] pt-6">
              <label htmlFor={inputId} className="block font-tech text-xs uppercase tracking-[0.12em] text-[#C5CDD8] mb-2">
                Planned university rollout · Early-access email
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  id={inputId}
                  type="email"
                  autoComplete="email"
                  placeholder="name@university.edu"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (err) setErr(null);
                  }}
                  aria-invalid={err ? 'true' : undefined}
                  aria-describedby={err ? `${inputId}-err` : undefined}
                  className="flex-1 min-h-[48px] rounded-full border border-[rgba(243,238,230,0.28)] bg-[rgba(7,9,15,0.72)] px-5 py-2.5 text-base text-[#F3EEE6] placeholder:text-[#7C8798]"
                />
                <MagneticButton
                  reducedMotion={reducedMotion}
                  isFinePointer={isFinePointer}
                  onClick={() => {
                    const form = document.getElementById(inputId)?.closest('form');
                    form?.requestSubmit();
                  }}
                  className="min-h-[48px] shrink-0 rounded-full border border-[rgba(243,238,230,0.34)] bg-[rgba(14,19,29,0.78)] px-6 py-2.5 text-sm font-medium text-[#F3EEE6] transition-colors hover:border-[#34D1BF] hover:text-[#6BE5D7]"
                >
                  <span>Join the early-access list</span>
                </MagneticButton>
              </div>
              {err && (
                <p id={`${inputId}-err`} role="alert" className="mt-2 text-sm text-[#FF8552]">
                  {err}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
