import React, { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { DemoShell } from '@/app/DemoShell';
import { ServiceWakingNotice } from '@/components/ui/ServiceWakingNotice';
import { DiscoverHeaderCard } from '@/features/demo/DiscoverHeaderCard';
import { DiscoverInsufficientCard } from '@/features/demo/DiscoverInsufficientCard';
import { DiscoverLockedBanner } from '@/features/demo/DiscoverLockedBanner';
import { DiscoverMatchGrid } from '@/features/demo/DiscoverMatchGrid';
import {
  isWakingUpError,
  useInitialDiscoveryQuery,
  useRunDiscoveryMutation,
} from '@/features/demo/useDiscoveryQueries';
import { useDeviceCapabilities } from '@/lib/useDeviceCapabilities';
import { requestConfirm } from '@/lib/confirmStore';
import type { LookingForMode, StudentProfile } from '@/types/horizon';
import { resolveEffectiveAnchor, useDemoStore, type ProfileOverrides } from '@/lib/demoStore';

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

const SAM_QUICK_COMPLETE_OVERRIDES: ProfileOverrides = {
  answeredCount: 10,
  interests: [
    'Civic climate resilience maps',
    'Quiet botanical sketching',
    'Acoustic coffeehouse mornings',
  ],
  goals: ['Co-build a small campus sustainability map with thoughtful engineers'],
  values: [
    'Unrushed attentive listening and calm integrity',
    'Caring about everyday human usability without ego',
  ],
  copingStyle:
    'Steadies through a quiet outdoor walk before talking honestly with one calm friend.',
  communicationStyle: 'Thoughtful, warm, steady notes before calm tea catch-ups.',
  conflictStyle: 'Gentle curiosity first, focusing on repair over blame.',
  strengths: ['Grounded field empathy and visual noticing'],
  growthAreas: ['Speaking up confidently inside fast debates'],
  lookingFor: ['friend', 'project', 'study'],
  availabilityWindows: ['weekday afternoons', 'sunday afternoons'],
};

export const DemoDiscoverPage: React.FC = () => {
  const { isMobile, isFinePointer, reducedMotion } = useDeviceCapabilities();

  const activeUserId = useDemoStore((s) => s.activeUserId);
  const customProfile = useDemoStore((s) => s.customProfile);
  const profileOverrides = useDemoStore((s) => s.profileOverrides);
  const selectedMode = useDemoStore((s) => s.selectedMode);
  const discoveriesUsed = useDemoStore((s) => s.discoveriesUsed);
  const discoveredResult = useDemoStore((s) => s.discoveredResult);
  const activeWhatIfPresetKey = useDemoStore((s) => s.activeWhatIfPresetKey);
  const judgeMode = useDemoStore((s) => s.judgeMode);
  const setInspectingStudentId = useDemoStore((s) => s.setInspectingStudentId);
  const setSelectedMode = useDemoStore((s) => s.setSelectedMode);
  const updateProfileOverrides = useDemoStore((s) => s.updateProfileOverrides);
  const applyApiDiscoveryResult = useDemoStore((s) => s.applyApiDiscoveryResult);
  const resetDiscoveriesOnly = useDemoStore((s) => s.resetDiscoveriesOnly);

  const anchor = resolveEffectiveAnchor({ activeUserId, customProfile, profileOverrides });
  const hasAnchor = Boolean(anchor);
  const hasOverrides = Object.keys(profileOverrides).length > 0;

  const initialQuery = useInitialDiscoveryQuery(
    anchor,
    selectedMode,
    hasOverrides,
    activeWhatIfPresetKey,
    hasAnchor && !discoveredResult
  );
  const discoveryMutation = useRunDiscoveryMutation();

  const [scanningHold, setScanningHold] = useState(false);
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
    if (!hasAnchor || discoveredResult || !initialQuery.data) return;
    heroProgressRef.current = 0.88;
    dawnProgressRef.current = 0.7;
    applyApiDiscoveryResult(initialQuery.data.discovery, discoveriesUsed === 0);
  }, [hasAnchor, discoveredResult, initialQuery.data, applyApiDiscoveryResult, discoveriesUsed]);

  const executeDiscoveryCall = async (
    targetAnchor: StudentProfile,
    nextMode: LookingForMode | 'all',
    overrideFlag: boolean,
    presetKey: string | null,
    spendSun: boolean
  ) => {
    setScanningHold(!reducedMotion);
    heroProgressRef.current = 0.35;
    dawnProgressRef.current = 0.25;
    try {
      const outcome = await discoveryMutation.mutateAsync({
        anchor: targetAnchor,
        mode: nextMode,
        hasOverrides: overrideFlag,
        singlePresetKey: presetKey,
      });
      heroProgressRef.current = 0.88;
      dawnProgressRef.current = 0.7;
      applyApiDiscoveryResult(outcome.discovery, spendSun);
    } catch {
      // Surface cleanly through discoveryMutation.error -> ServiceWakingNotice
    } finally {
      setScanningHold(false);
    }
  };

  const triggerNextDiscovery = async (nextMode: LookingForMode | 'all') => {
    if (!anchor || discoveriesUsed >= 2) return;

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
    await executeDiscoveryCall(anchor, nextMode, hasOverrides, activeWhatIfPresetKey, true);
  };

  const handleQuickCompleteSam = () => {
    if (!anchor) return;
    updateProfileOverrides(SAM_QUICK_COMPLETE_OVERRIDES, null, 'sam-enriched');
    const enrichedAnchor: StudentProfile = { ...anchor, ...SAM_QUICK_COMPLETE_OVERRIDES };
    void executeDiscoveryCall(
      enrichedAnchor,
      selectedMode,
      true,
      'sam-enriched',
      discoveriesUsed === 0
    );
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
  const isScanning = scanningHold || initialQuery.isFetching || discoveryMutation.isPending;
  const serviceWakingUp =
    !isScanning &&
    (isWakingUpError(initialQuery.error) || isWakingUpError(discoveryMutation.error)) &&
    !discoveredResult;

  return (
    <DemoShell backgroundLayer={backgroundWebGL}>
      <div className="mx-auto max-w-[1100px] space-y-7">
        <DiscoverHeaderCard
          anchor={anchor}
          confidenceTier={discoveredResult?.userConfidenceTier}
          judgeMode={judgeMode}
          remainingSuns={remainingSuns}
          discoveriesUsed={discoveriesUsed}
          isLocked={isLocked}
          scanning={isScanning}
          insufficientEvidence={discoveredResult?.insufficientEvidence}
          selectedMode={selectedMode}
          onInspectStudent={setInspectingStudentId}
          onTriggerDiscovery={(nextMode) => void triggerNextDiscovery(nextMode)}
        />

        {isLocked && <DiscoverLockedBanner onResetDiscoveries={resetDiscoveriesOnly} />}

        {isScanning && (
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

        {serviceWakingUp && (
          <ServiceWakingNotice
            onRetry={() => {
              if (discoveryMutation.isError) {
                void executeDiscoveryCall(
                  anchor,
                  selectedMode,
                  hasOverrides,
                  activeWhatIfPresetKey,
                  discoveriesUsed < 2
                );
              } else {
                void initialQuery.refetch();
              }
            }}
            retrying={initialQuery.isFetching || discoveryMutation.isPending}
          />
        )}

        {!isScanning && !serviceWakingUp && discoveredResult?.insufficientEvidence && (
          <DiscoverInsufficientCard
            displayName={anchor.displayName}
            answeredCount={anchor.answeredCount}
            gentleNotice={discoveredResult.gentleNotice}
            missingPrompts={discoveredResult.missingPrompts}
            onQuickCompleteSam={handleQuickCompleteSam}
          />
        )}

        {!isScanning &&
          !serviceWakingUp &&
          discoveredResult &&
          !discoveredResult.insufficientEvidence && (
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
