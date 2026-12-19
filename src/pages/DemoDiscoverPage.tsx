import React, { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { DemoShell } from '@/app/DemoShell';
import { DiscoverHeaderCard } from '@/features/demo/DiscoverHeaderCard';
import { DiscoverInsufficientCard } from '@/features/demo/DiscoverInsufficientCard';
import { DiscoverLockedBanner } from '@/features/demo/DiscoverLockedBanner';
import { DiscoverMatchGrid } from '@/features/demo/DiscoverMatchGrid';
import { useDeviceCapabilities } from '@/lib/useDeviceCapabilities';
import { requestConfirm } from '@/lib/confirmStore';
import { assessAnchorConfidence } from '@/engine/confidence';
import type { LookingForMode } from '@/types/horizon';
import { resolveEffectiveAnchor, useDemoStore } from '@/lib/demoStore';

const HeroCanvas = lazy(() => import('@/features/landing/three/HeroCanvas'));

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export const DemoDiscoverPage: React.FC = () => {
  const { isMobile, isFinePointer, reducedMotion } = useDeviceCapabilities();

  const activeUserId = useDemoStore((s) => s.activeUserId);
  const customProfile = useDemoStore((s) => s.customProfile);
  const profileOverrides = useDemoStore((s) => s.profileOverrides);
  const selectedMode = useDemoStore((s) => s.selectedMode);
  const discoveriesUsed = useDemoStore((s) => s.discoveriesUsed);
  const discoveredResult = useDemoStore((s) => s.discoveredResult);
  const judgeMode = useDemoStore((s) => s.judgeMode);
  const setInspectingStudentId = useDemoStore((s) => s.setInspectingStudentId);
  const setSelectedMode = useDemoStore((s) => s.setSelectedMode);
  const runDiscoverySession = useDemoStore((s) => s.runDiscoverySession);
  const enrichSamInSession = useDemoStore((s) => s.enrichSamInSession);
  const resetDiscoveriesOnly = useDemoStore((s) => s.resetDiscoveriesOnly);

  const anchor = resolveEffectiveAnchor({ activeUserId, customProfile, profileOverrides });
  const hasAnchor = Boolean(anchor);
  const anchorConfidence = anchor ? assessAnchorConfidence(anchor) : null;

  const [scanning, setScanning] = useState(false);
  const [mountWebgl, setMountWebgl] = useState(false);
  const heroProgressRef = useRef(0.55);
  const heroOpacityRef = useRef(0.65);
  const dawnProgressRef = useRef(0.45);
  const dimFieldRef = useRef(0.15);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    document.title = anchor
      ? `${anchor.displayName} · Discover | HORIZON Demo`
      : 'Discover | HORIZON Demo';
  }, [anchor]);

  useEffect(() => {
    const id = window.setTimeout(() => setMountWebgl(true), 120);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!reducedMotion && isFinePointer) {
      const onMove = (e: PointerEvent) => {
        mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouseRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
      };
      window.addEventListener('pointermove', onMove, { passive: true });
      return () => window.removeEventListener('pointermove', onMove);
    }
  }, [reducedMotion, isFinePointer]);

  useEffect(() => {
    if (!hasAnchor) return;
    if (discoveredResult) return;

    if (reducedMotion) {
      heroProgressRef.current = 0.85;
      dawnProgressRef.current = 0.65;
      runDiscoverySession(selectedMode);
      return;
    }

    setScanning(true);
    heroProgressRef.current = 0.35;
    dawnProgressRef.current = 0.25;

    const timer = window.setTimeout(() => {
      heroProgressRef.current = 0.88;
      dawnProgressRef.current = 0.7;
      runDiscoverySession(selectedMode);
      setScanning(false);
    }, 950);

    return () => window.clearTimeout(timer);
  }, [hasAnchor, discoveredResult, reducedMotion, runDiscoverySession, selectedMode]);

  const triggerNextDiscovery = async (nextMode: LookingForMode | 'all') => {
    if (discoveriesUsed >= 2) return;

    const confirmed = await requestConfirm({
      title: 'Run a Horizon discovery?',
      consequence: 'This uses 1 of your 2 discoveries. Next one opens after 12 months.',
      detail: 'Intended yearly platform rule — in this demo sandbox you can reset your account later.',
      confirmLabel: 'Hold to discover',
      cancelLabel: 'Keep looking',
      holdToConfirm: true,
      holdDurationMs: 1200,
      tone: 'ember',
    });
    if (!confirmed) return;

    setSelectedMode(nextMode);

    if (reducedMotion) {
      runDiscoverySession(nextMode);
      return;
    }

    setScanning(true);
    window.setTimeout(() => {
      runDiscoverySession(nextMode);
      setScanning(false);
    }, 750);
  };

  const handleQuickCompleteSam = () => {
    enrichSamInSession({
      answeredCount: 10,
      interests: [
        'Civic climate resilience maps',
        'Quiet botanical sketching',
        'Acoustic coffeehouse mornings',
      ],
      goals: [
        'Co-build a small campus sustainability map with thoughtful engineers',
      ],
      values: [
        'Unrushed attentive listening and calm integrity',
        'Caring about everyday human usability without ego',
      ],
      copingStyle:
        'Steadies through a quiet outdoor walk before talking honestly with one calm friend.',
      communicationStyle:
        'Thoughtful, warm, steady notes before calm tea catch-ups.',
      conflictStyle: 'Gentle curiosity first, focusing on repair over blame.',
      strengths: ['Grounded field empathy and visual noticing'],
      growthAreas: ['Speaking up confidently inside fast debates'],
      lookingFor: ['friend', 'project', 'study'],
      availabilityWindows: ['weekday afternoons', 'sunday afternoons'],
    });
  };

  const backgroundWebGL = mountWebgl ? (
    <CanvasErrorBoundary>
      <Suspense fallback={null}>
        <div className="h-full w-full opacity-55">
          <HeroCanvas
            heroProgressRef={heroProgressRef}
            heroOpacityRef={heroOpacityRef}
            dawnProgressRef={dawnProgressRef}
            dimFieldRef={dimFieldRef}
            mouseRef={mouseRef}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />
        </div>
      </Suspense>
    </CanvasErrorBoundary>
  ) : null;

  if (!anchor) {
    return (
      <DemoShell backgroundLayer={backgroundWebGL}>
        <div className="mx-auto max-w-[600px] rounded-3xl border border-[rgba(243,238,230,0.16)] bg-[rgba(14,19,29,0.88)] p-8 text-center">
          <p className="font-tech text-xs uppercase tracking-[0.16em] text-[#EAB47A]">
            No active perspective yet
          </p>
          <h1 className="font-editorial mt-3 text-3xl text-[#F3EEE6]">
            Pick a fictional student first
          </h1>
          <p className="mt-3 text-sm text-[#C5CDD8]">
            Choose one of the six demo accounts or sketch your own 60-second profile to step into
            Horizon Demo University discovery.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/demo"
              className="min-h-[46px] inline-flex items-center rounded-full bg-[#F3EEE6] px-6 py-2.5 text-sm font-semibold text-[#07090F] no-underline hover:bg-[#FF8552]"
            >
              Choose a persona →
            </Link>
            <Link
              to="/demo/onboarding"
              className="min-h-[46px] inline-flex items-center rounded-full border border-[rgba(52,209,191,0.45)] px-6 py-2.5 text-sm font-medium text-[#34D1BF] no-underline hover:bg-[rgba(52,209,191,0.1)]"
            >
              Build custom profile
            </Link>
          </div>
        </div>
      </DemoShell>
    );
  }

  const remainingSuns = Math.max(0, 2 - discoveriesUsed);
  const isLocked = discoveriesUsed >= 2;

  return (
    <DemoShell backgroundLayer={backgroundWebGL}>
      <div className="mx-auto max-w-[1100px] space-y-7">
        <DiscoverHeaderCard
          anchor={anchor}
          confidenceTier={anchorConfidence?.tier}
          judgeMode={judgeMode}
          remainingSuns={remainingSuns}
          discoveriesUsed={discoveriesUsed}
          isLocked={isLocked}
          scanning={scanning}
          insufficientEvidence={discoveredResult?.insufficientEvidence}
          selectedMode={selectedMode}
          onInspectStudent={setInspectingStudentId}
          onTriggerDiscovery={(nextMode) => void triggerNextDiscovery(nextMode)}
        />

        {isLocked && <DiscoverLockedBanner onResetDiscoveries={resetDiscoveriesOnly} />}

        {/* Scanning pulse animation */}
        {scanning && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-3xl border border-[rgba(52,209,191,0.28)] bg-[rgba(14,19,29,0.82)] p-8 sm:p-10 text-center"
          >
            <div className="mx-auto mb-5 h-16 w-16 rounded-full border border-[#34D1BF] flex items-center justify-center relative">
              <span className="h-3.5 w-3.5 rounded-full bg-[#EB6B3A]" />
              {!reducedMotion && (
                <span className="absolute inset-0 rounded-full border border-[#34D1BF] animate-ping opacity-40" />
              )}
            </div>
            <p className="font-editorial text-2xl text-[#F3EEE6]">
              Reading signals across Horizon Demo University…
            </p>
            <p className="mt-2 text-sm text-[#A8B1BE]">
              Checking constraints, philosophical grounding, complementary stress rhythms, and timing.
            </p>
          </div>
        )}

        {!scanning && discoveredResult?.insufficientEvidence && (
          <DiscoverInsufficientCard
            displayName={anchor.displayName}
            answeredCount={anchor.answeredCount}
            gentleNotice={discoveredResult.gentleNotice}
            missingPrompts={discoveredResult.missingPrompts}
            onQuickCompleteSam={handleQuickCompleteSam}
          />
        )}

        {!scanning && discoveredResult && !discoveredResult.insufficientEvidence && (
          <DiscoverMatchGrid
            anchor={anchor}
            evaluatedCount={discoveredResult.evaluatedCount}
            matches={discoveredResult.matches}
            judgeMode={judgeMode}
            reducedMotion={reducedMotion}
            onInspectStudent={setInspectingStudentId}
          />
        )}
      </div>
    </DemoShell>
  );
};
