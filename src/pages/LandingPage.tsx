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
import { Footer } from '@/features/landing/sections/Footer';

gsap.registerPlugin(ScrollTrigger);

const HeroCanvas = lazy(() => import('@/features/landing/three/HeroCanvas'));
const LandingBelowFold = lazy(() => import('@/features/landing/sections/LandingBelowFold'));

function LandingPage() {
  const { isMobile, isFinePointer, reducedMotion } = useDeviceCapabilities();
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [mountHeroCanvas, setMountHeroCanvas] = useState(false);
  const [mountBelowFold, setMountBelowFold] = useState(false);

  const heroProgressRef = useRef(0);
  const heroOpacityRef = useRef(1);
  const dawnProgressRef = useRef(0);
  const dimFieldRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    document.title = 'HORIZON — Conversational compatibility & live sandbox demo';
  }, []);

  // Defer WebGL Three.js hydration: fast idle on desktop, interaction-or-idle on mobile
  useEffect(() => {
    if (!isMobile) {
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (win.requestIdleCallback) {
        const idleId = win.requestIdleCallback(() => setMountHeroCanvas(true), { timeout: 220 });
        return () => win.cancelIdleCallback?.(idleId);
      }
      const id = window.setTimeout(() => setMountHeroCanvas(true), 220);
      return () => window.clearTimeout(id);
    }

    const triggerMount = () => setMountHeroCanvas(true);
    const id = window.setTimeout(triggerMount, 3400);
    window.addEventListener('pointerdown', triggerMount, { once: true, passive: true });
    window.addEventListener('scroll', triggerMount, { once: true, passive: true });
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('pointerdown', triggerMount);
      window.removeEventListener('scroll', triggerMount);
    };
  }, [isMobile]);

  // Let initial hero typography paint settle cleanly before pulling below-fold chunk
  useEffect(() => {
    const id = window.setTimeout(() => setMountBelowFold(true), isMobile ? 350 : 50);
    return () => window.clearTimeout(id);
  }, [isMobile]);

  useEffect(() => {
    // Use native smooth inertial scrolling on mobile touch viewports and reduced-motion setups
    if (reducedMotion || isMobile) return;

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
  }, [reducedMotion, isMobile]);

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
          <Suspense fallback={<div className="min-h-[1200px]" aria-hidden="true" />}>
            {mountBelowFold ? (
              <LandingBelowFold
                isMobile={isMobile}
                isFinePointer={isFinePointer}
                reducedMotion={reducedMotion}
                dawnProgressRef={dawnProgressRef}
              />
            ) : (
              <div className="min-h-[1200px]" aria-hidden="true" />
            )}
          </Suspense>
        </main>

        <Footer />
        <WaitlistDialog open={waitlistOpen} onClose={() => setWaitlistOpen(false)} />
      </div>
    </MotionConfig>
  );
}
export default LandingPage;
