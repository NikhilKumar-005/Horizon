import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useDeviceCapabilities } from '@/lib/useDeviceCapabilities';
import { TopNav } from '@/features/landing/chrome/TopNav';
import { CustomCursor } from '@/features/landing/chrome/CustomCursor';
import { TopographicLayer } from '@/components/ui/TopographicLayer';
import { WaitlistDialog } from '@/features/landing/chrome/WaitlistDialog';
import { HeroSection } from '@/features/landing/sections/HeroSection';
import { GapSection } from '@/features/landing/sections/GapSection';
import { WordsNotScoreSection } from '@/features/landing/sections/WordsNotScoreSection';
import { SimilarCompatibleSection } from '@/features/landing/sections/SimilarCompatibleSection';
import { HowItWorksSection } from '@/features/landing/sections/HowItWorksSection';
import { EnginePipelineSection } from '@/features/landing/sections/EnginePipelineSection';
import { MatchCardSection } from '@/features/landing/sections/MatchCardSection';
import { WhatIfPreviewSection } from '@/features/landing/sections/WhatIfPreviewSection';
import { DemoAccountsShowcaseSection } from '@/features/landing/sections/DemoAccountsShowcaseSection';
import { AsksMarqueeSection } from '@/features/landing/sections/AsksMarqueeSection';
import { TwoDiscoveriesSection } from '@/features/landing/sections/TwoDiscoveriesSection';
import { UseCasesSection } from '@/features/landing/sections/UseCasesSection';
import { PrivacySection } from '@/features/landing/sections/PrivacySection';
import { RealVsSimulatedSection } from '@/features/landing/sections/RealVsSimulatedSection';
import { FaqSection } from '@/features/landing/sections/FaqSection';
import { SunriseCtaSection } from '@/features/landing/sections/SunriseCtaSection';
import { Footer } from '@/features/landing/sections/Footer';

gsap.registerPlugin(ScrollTrigger);

const HeroCanvas = lazy(() => import('@/features/landing/three/HeroCanvas'));

function LandingPage() {
  const { isMobile, isFinePointer, reducedMotion } = useDeviceCapabilities();
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [mountHeroCanvas, setMountHeroCanvas] = useState(false);

  const heroProgressRef = useRef(0);
  const heroOpacityRef = useRef(1);
  const dawnProgressRef = useRef(0);
  const dimFieldRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    document.title = 'HORIZON — Conversational compatibility & live sandbox demo';
  }, []);

  // Defer heavy WebGL Three.js hydration until browser is idle after initial paint
  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (win.requestIdleCallback) {
      const idleId = win.requestIdleCallback(() => setMountHeroCanvas(true), { timeout: 220 });
      return () => win.cancelIdleCallback?.(idleId);
    }
    const id = window.setTimeout(() => setMountHeroCanvas(true), 120);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => 1 - Math.pow(1 - t, 3.2),
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Smooth anchor navigation with Lenis
    const onClickAnchor = (e: MouseEvent) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href^="#"]');
      if (!(anchor instanceof HTMLAnchorElement)) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const dest = document.querySelector(hash);
      if (dest) {
        e.preventDefault();
        lenis.scrollTo(dest as HTMLElement, { offset: 0, duration: 1.05 });
      }
    };

    document.addEventListener('click', onClickAnchor);

    return () => {
      document.removeEventListener('click', onClickAnchor);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion || !isFinePointer) return;

    const onMove = (e: PointerEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion, isFinePointer]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#07090F] text-[#F3EEE6]">
        <a href="#hero" className="skip-link">
          Skip to content
        </a>

        {/* Immediate gradient backdrop for sub-second first paint */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 45% at 50% 53%, rgba(235, 107, 58, 0.22), rgba(52, 209, 191, 0.08) 42%, #07090F 74%), linear-gradient(180deg, #07090F 0%, #0D121D 52%, #06080E 100%)',
          }}
        />

        {/* Shared atmospheric horizon WebGL sky + receding student-body point field */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
          {mountHeroCanvas && (
            <Suspense fallback={null}>
              <HeroCanvas
                heroProgressRef={heroProgressRef}
                heroOpacityRef={heroOpacityRef}
                dawnProgressRef={dawnProgressRef}
                dimFieldRef={dimFieldRef}
                mouseRef={mouseRef}
                isMobile={isMobile}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          )}
        </div>

        <TopographicLayer reducedMotion={reducedMotion} />
        <CustomCursor enabled={isFinePointer && !isMobile && !reducedMotion} />

        <TopNav
          onOpenWaitlist={() => setWaitlistOpen(true)}
          dialogOpen={waitlistOpen}
          isFinePointer={isFinePointer}
          reducedMotion={reducedMotion}
        />

        <main id="content" className="relative z-10">
          <HeroSection
            heroProgressRef={heroProgressRef}
            onOpenWaitlist={() => setWaitlistOpen(true)}
            isFinePointer={isFinePointer}
            reducedMotion={reducedMotion}
          />
          <GapSection
            dimFieldRef={dimFieldRef}
            heroOpacityRef={heroOpacityRef}
            reducedMotion={reducedMotion}
          />
          <WordsNotScoreSection reducedMotion={reducedMotion} />
          <SimilarCompatibleSection isMobile={isMobile} reducedMotion={reducedMotion} />
          <HowItWorksSection reducedMotion={reducedMotion} />
          <EnginePipelineSection reducedMotion={reducedMotion} />
          <MatchCardSection reducedMotion={reducedMotion} />
          <WhatIfPreviewSection reducedMotion={reducedMotion} />
          <DemoAccountsShowcaseSection />
          <AsksMarqueeSection reducedMotion={reducedMotion} />
          <TwoDiscoveriesSection reducedMotion={reducedMotion} />
          <UseCasesSection reducedMotion={reducedMotion} />
          <PrivacySection reducedMotion={reducedMotion} />
          <RealVsSimulatedSection reducedMotion={reducedMotion} />
          <FaqSection />
          <SunriseCtaSection
            dawnProgressRef={dawnProgressRef}
            isFinePointer={isFinePointer}
            reducedMotion={reducedMotion}
          />
        </main>

        <Footer />
        <WaitlistDialog open={waitlistOpen} onClose={() => setWaitlistOpen(false)} />
      </div>
    </MotionConfig>
  );
}
export default LandingPage;
