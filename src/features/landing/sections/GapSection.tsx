import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface GapSectionProps {
  dimFieldRef: React.MutableRefObject<number>;
  heroOpacityRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

const GAP_WORDS = [
  { text: 'Surrounded', accent: false },
  { text: 'by', accent: false },
  { text: 'thousands.', accent: false },
  { text: 'Connected', accent: true },
  { text: 'to', accent: false },
  { text: 'few.', accent: true },
];

export const GapSection: React.FC<GapSectionProps> = ({
  dimFieldRef,
  heroOpacityRef,
  reducedMotion,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const wordsRef = useRef<HTMLSpanElement[]>([]);
  const noteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) {
      wordsRef.current.forEach((el, idx) => {
        if (!el) return;
        el.style.color = GAP_WORDS[idx]?.accent ? '#FF8552' : '#F3EEE6';
      });
      if (noteRef.current) noteRef.current.style.opacity = '1';
      return;
    }

    const ctx = gsap.context(() => {
      // Fade Hero convergence nodes cleanly before #the-gap locks
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 95%',
        end: 'top 20%',
        scrub: true,
        onUpdate: (self) => {
          heroOpacityRef.current = 1 - self.progress;
        },
        onLeave: () => {
          heroOpacityRef.current = 0;
        },
        onEnterBack: () => {
          heroOpacityRef.current = 1;
        },
      });
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: '+=115%',
        pin: true,
        pinSpacing: true,
        scrub: 0.7,
        onEnter: () => {
          dimFieldRef.current = 0.25;
        },
        onUpdate: (self) => {
          const p = self.progress;
          // Dim surrounding point field as solitude sentence lights up, leaving a few unlinked sparks
          const bell = Math.sin(Math.min(Math.max(p, 0), 1) * Math.PI);
          dimFieldRef.current = bell * 0.82;

          const count = GAP_WORDS.length;
          wordsRef.current.forEach((el, idx) => {
            if (!el) return;
            const start = (idx / count) * 0.65;
            const local = gsap.utils.clamp(0, 1, (p - start) / 0.22);
            const lit = local > 0.35;
            el.style.color = lit
              ? GAP_WORDS[idx].accent
                ? '#FF8552'
                : '#F3EEE6'
              : '#768295';
            el.style.transform = `translate3d(0, ${(1 - local) * 6}px, 0)`;
          });

          if (noteRef.current) {
            const noteAlpha = gsap.utils.clamp(0.45, 1, 0.45 + Math.max(0, p - 0.35) * 0.85);
            noteRef.current.style.opacity = noteAlpha.toFixed(3);
            noteRef.current.style.transform = `translate3d(0, ${(1 - noteAlpha) * 10}px, 0)`;
          }
        },
        onLeave: () => {
          dimFieldRef.current = 0;
        },
        onLeaveBack: () => {
          dimFieldRef.current = 0;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [dimFieldRef, heroOpacityRef, reducedMotion]);

  return (
    <section
      id="the-gap"
      ref={sectionRef}
      aria-label="The quiet gap on campus"
      className="relative z-10 flex min-h-[100svh] w-full items-center border-t border-[rgba(243,238,230,0.08)]"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 py-20 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-9">
            <p className="font-tech mb-6 text-[0.75rem] uppercase tracking-[0.18em] text-[#A8B1BE]">
              01 · The Campus Paradox
            </p>
            <h2
              className="font-editorial text-[#F3EEE6]"
              style={{
                fontSize: 'clamp(2.5rem, 6.4vw, 5.75rem)',
                lineHeight: 0.98,
                letterSpacing: '-0.025em',
              }}
            >
              {GAP_WORDS.map((word, idx) => (
                <React.Fragment key={word.text + idx}>
                  <span
                    ref={(el) => {
                      if (el) wordsRef.current[idx] = el;
                    }}
                    className="inline-block transition-colors duration-300"
                    style={{
                      color: reducedMotion
                        ? word.accent
                          ? '#FF8552'
                          : '#F3EEE6'
                        : '#768295',
                    }}
                  >
                    {word.text}
                  </span>
                  {idx === 2 ? <br className="hidden sm:inline" /> : ' '}
                </React.Fragment>
              ))}
            </h2>
          </div>

          <div
            ref={noteRef}
            className="lg:col-span-3 lg:pb-3 border-l border-[rgba(243,238,230,0.18)] pl-5"
            style={{ opacity: reducedMotion ? 1 : 0.68 }}
          >
            <p className="text-sm leading-relaxed text-[#C5CDD8]">
              Proximity fills lecture halls, yet leaves real conversations unstarted. Surface bios
              rarely reveal who steadies you or stretches your thinking.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
