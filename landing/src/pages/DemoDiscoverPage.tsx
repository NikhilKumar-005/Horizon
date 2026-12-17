import React, { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { DemoShell } from '../components/demo/DemoShell';
import { EvidenceChip } from '../components/demo/EvidenceChip';
import { OrbAvatar } from '../components/demo/OrbAvatar';
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities';
import { requestConfirm } from '../store/confirmStore';
import { assessAnchorConfidence } from '../engine/confidence';
import type { LookingForMode, MatchArchetype } from '../engine/types';
import { resolveEffectiveAnchor, useDemoStore } from '../store/demoStore';

const HeroCanvas = lazy(() => import('../components/three/HeroCanvas'));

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

const ARCHETYPE_LABELS: Record<
  MatchArchetype,
  { badge: string; accentClass: string }
> = {
  shared_ground: {
    badge: 'Shared Ground Lead',
    accentClass: 'border-[rgba(235,107,58,0.45)] bg-[rgba(235,107,58,0.12)] text-[#FFAD87]',
  },
  complementary: {
    badge: 'Complementary Dynamics Lead',
    accentClass: 'border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.12)] text-[#6FB8B0]',
  },
  practical: {
    badge: 'Practical Fit Lead',
    accentClass: 'border-[rgba(234,180,122,0.45)] bg-[rgba(234,180,122,0.12)] text-[#EAB47A]',
  },
};

const MODE_OPTIONS: { id: LookingForMode | 'all'; label: string }[] = [
  { id: 'all', label: 'All lenses' },
  { id: 'friend', label: 'Friend' },
  { id: 'study', label: 'Study partner' },
  { id: 'project', label: 'Project collaborator' },
  { id: 'conversation', label: 'Deep conversation' },
];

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

  // First arrival reveal so judges reach a real match in <15s cleanly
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
        {/* Top horizon bar: active perspective + Two-Discovery Sun rule */}
        <section
          aria-label="Discovery controls"
          className="rounded-3xl border border-[rgba(243,238,230,0.14)] bg-[rgba(14,19,29,0.84)] backdrop-blur-md p-5 sm:p-6"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <OrbAvatar signature={anchor.orbSignature} size={58} />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-editorial text-2xl sm:text-3xl text-[#F3EEE6]">
                    {anchor.displayName}’s Horizon
                  </h1>
                  {anchorConfidence && (
                    <span className="rounded-full border border-[rgba(52,209,191,0.35)] bg-[rgba(52,209,191,0.1)] px-3 py-0.5 font-tech text-[0.66rem] uppercase tracking-[0.12em] text-[#34D1BF]">
                      Evidence: {anchorConfidence.tier}
                    </span>
                  )}
                  {judgeMode && (
                    <button
                      type="button"
                      onClick={() => setInspectingStudentId(anchor.id)}
                      className="rounded-full border border-[rgba(234,180,122,0.4)] bg-[rgba(234,180,122,0.1)] px-3 py-1 font-tech text-[0.64rem] uppercase tracking-[0.1em] text-[#EAB47A] hover:bg-[rgba(234,180,122,0.2)]"
                    >
                      See how {anchor.displayName} answered
                    </button>
                  )}
                </div>
                <p className="mt-1 text-xs sm:text-sm text-[#C5CDD8]">
                  {anchor.program} · {anchor.year} · <span className="font-tech">{anchor.mbti}</span>
                </p>
              </div>
            </div>

            {/* Two-Sun counter (intended platform rule) */}
            <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.68)] px-4 py-3">
              <div className="flex items-center gap-2.5" aria-label={`${remainingSuns} of 2 discoveries left`}>
                {[0, 1].map((idx) => {
                  const active = idx < remainingSuns;
                  return (
                    <svg
                      key={idx}
                      aria-hidden="true"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                    >
                      <line
                        x1="2"
                        y1="17"
                        x2="22"
                        y2="17"
                        stroke="rgba(243,238,230,0.3)"
                        strokeWidth="1.2"
                      />
                      <circle
                        cx="12"
                        cy={active ? '11' : '18.5'}
                        r="4.8"
                        fill={active ? '#EB6B3A' : 'rgba(124,135,152,0.3)'}
                      />
                    </svg>
                  );
                })}
                <div>
                  <p className="font-tech text-[0.68rem] uppercase tracking-[0.12em] text-[#F3EEE6]">
                    {remainingSuns} of 2 suns left
                  </p>
                  <p className="text-[0.72rem] text-[#7C8798]">Intended yearly cap</p>
                </div>
              </div>

              {isLocked ? (
                <span className="inline-flex min-h-[36px] items-center rounded-full border border-[rgba(234,180,122,0.38)] bg-[rgba(234,180,122,0.1)] px-3.5 py-1 font-tech text-[0.68rem] uppercase tracking-[0.12em] text-[#EAB47A]">
                  Cycle complete · Locked
                </span>
              ) : (
                !discoveredResult?.insufficientEvidence && (
                  <button
                    type="button"
                    disabled={scanning}
                    onClick={() => void triggerNextDiscovery(selectedMode)}
                    className="min-h-[42px] rounded-full bg-[#F3EEE6] px-4 py-2 text-xs font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552] disabled:opacity-60"
                  >
                    {discoveriesUsed === 0
                      ? 'Reveal my 3 matches'
                      : 'Use 2nd discovery sun'}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Connection lens selector */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[rgba(243,238,230,0.08)] pt-4">
            <span className="font-tech text-[0.66rem] uppercase tracking-[0.12em] text-[#7C8798] mr-1">
              Connection lens:
            </span>
            {MODE_OPTIONS.map((opt) => {
              const active = selectedMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  disabled={isLocked && !active}
                  onClick={() => void triggerNextDiscovery(opt.id)}
                  className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs transition-colors ${
                    active
                      ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.14)] text-[#F3EEE6]'
                      : 'border-[rgba(243,238,230,0.14)] bg-transparent text-[#A8B1BE] hover:text-[#F3EEE6] disabled:opacity-45'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Locked state banner after 2nd discovery */}
        {isLocked && (
          <section
            aria-label="Annual discovery limit reached"
            className="rounded-3xl border border-[rgba(234,180,122,0.38)] bg-[linear-gradient(135deg,rgba(234,180,122,0.1),rgba(14,19,29,0.92))] p-6 sm:p-7"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-[40rem]">
                <p className="font-tech text-[0.7rem] uppercase tracking-[0.15em] text-[#EAB47A]">
                  Intended Platform Rule · Both Discoveries Used
                </p>
                <h2 className="font-editorial mt-1.5 text-2xl sm:text-3xl text-[#F3EEE6]">
                  Your next discovery opens in 12 months
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#C5CDD8]">
                  In the real HORIZON, limiting students to two discovery cycles per year prevents
                  disposable swiping so every introduction carries real attention. Your current
                  three matches remain open below.
                </p>
              </div>
              <button
                type="button"
                onClick={resetDiscoveriesOnly}
                className="shrink-0 min-h-[46px] rounded-full bg-[#EAB47A] px-5 py-2.5 text-sm font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552]"
              >
                Demo only: reset my account
              </button>
            </div>
          </section>
        )}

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

        {/* Insufficient-evidence safeguard (Sam just joined) */}
        {!scanning && discoveredResult?.insufficientEvidence && (
          <section
            aria-label="More reflections needed"
            className="rounded-3xl border border-[rgba(234,180,122,0.4)] bg-[rgba(14,19,29,0.9)] p-6 sm:p-8"
          >
            <p className="font-tech text-xs uppercase tracking-[0.15em] text-[#EAB47A]">
              Evidence Safeguard Triggered · No Guesswork
            </p>
            <h2 className="font-editorial mt-2 text-3xl text-[#F3EEE6]">
              We need to know you a little better
            </h2>
            <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-[#C5CDD8]">
              {discoveredResult.gentleNotice}
            </p>

            <div className="mt-5 rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.65)] p-5">
              <p className="font-tech text-[0.7rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
                Reflections still missing for {anchor.displayName} ({anchor.answeredCount} answered so far)
              </p>
              <ul className="mt-3 space-y-2 text-sm text-[#E3E7EE]">
                {discoveredResult.missingPrompts.map((prompt) => (
                  <li key={prompt} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#EAB47A] shrink-0" />
                    <span>{prompt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleQuickCompleteSam}
                className="min-h-[48px] rounded-full bg-[#34D1BF] px-6 py-3 text-sm font-semibold text-[#07090F] transition-colors hover:bg-[#72e6d8]"
              >
                Answer Sam’s missing reflections & unveil matches →
              </button>
              <Link
                to="/demo/onboarding"
                className="min-h-[48px] inline-flex items-center rounded-full border border-[rgba(243,238,230,0.22)] px-6 py-3 text-sm font-medium text-[#F3EEE6] no-underline hover:border-[#FF8552]"
              >
                Or open full 60s onboarding
              </Link>
            </div>
          </section>
        )}

        {/* Top-3 Staggered Sun-Rise Cards */}
        {!scanning && discoveredResult && !discoveredResult.insufficientEvidence && (
          <section aria-label="Your three matches" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#F3EEE6]">
                Three minds surfaced from {discoveredResult.evaluatedCount} peers
              </h2>
              <p className="font-tech text-[0.7rem] uppercase tracking-[0.12em] text-[#A8B1BE]">
                Ordered internally · Zero percentages displayed
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
              {discoveredResult.matches.map((match, idx) => {
                const { candidate, card } = match;
                const archMeta = ARCHETYPE_LABELS[card.leadArchetype];
                const candidateEvidencePool =
                  card.leadArchetype === 'complementary'
                    ? [
                        ...card.complementaryDynamics,
                        ...card.alignedPerspectives,
                        ...card.sharedGround,
                        ...card.practicalReadiness,
                      ]
                    : card.leadArchetype === 'practical'
                      ? [
                          ...card.practicalReadiness,
                          ...card.complementaryDynamics,
                          ...card.alignedPerspectives,
                          ...card.sharedGround,
                        ]
                      : [
                          ...card.sharedGround,
                          ...card.alignedPerspectives,
                          ...card.complementaryDynamics,
                          ...card.practicalReadiness,
                        ];
                const leadProof =
                  candidateEvidencePool.find((item) => item.claim === card.whyMightConnect) ??
                  candidateEvidencePool[0];
                const highlightItems = candidateEvidencePool
                  .filter((item) => item.claim !== card.whyMightConnect)
                  .slice(0, 2);

                return (
                  <motion.article
                    key={candidate.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.65,
                      delay: reducedMotion ? 0 : idx * 0.14,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex flex-col justify-between rounded-3xl border border-[rgba(243,238,230,0.16)] bg-[linear-gradient(170deg,rgba(19,25,36,0.92),rgba(7,9,15,0.95))] p-6 shadow-[0_22px_55px_-26px_rgba(0,0,0,0.85)]"
                  >
                    <div>
                      {/* Candidate orb blended subtly with anchor aura */}
                      <div className="flex items-start justify-between gap-3">
                        <OrbAvatar
                          signature={anchor.orbSignature}
                          secondarySignature={candidate.orbSignature}
                          size={58}
                        />
                        <div className="flex flex-col items-end gap-1.5">
                          <span
                            className={`rounded-full border px-3 py-1 font-tech text-[0.62rem] uppercase tracking-[0.1em] ${archMeta.accentClass}`}
                          >
                            {archMeta.badge}
                          </span>
                          <span className="font-tech text-[0.64rem] text-[#A8B1BE]">
                            Signal: {card.evidenceTierLabel}
                          </span>
                        </div>
                      </div>

                      <h3 className="font-editorial mt-4 text-3xl text-[#F3EEE6]">
                        {candidate.displayName}
                      </h3>
                      <p className="font-tech mt-1 text-xs text-[#34D1BF]">
                        {candidate.program} · {candidate.year}
                      </p>

                      {/* One-sentence grounded reason + immediate proof toggle */}
                      <p className="mt-4 text-sm font-medium leading-relaxed text-[#F3EEE6]">
                        {card.whyMightConnect}
                      </p>
                      {leadProof && (
                        <EvidenceChip
                          fromAnswers={leadProof.fromAnswers}
                          candidateName={candidate.displayName}
                          anchorName={anchor.displayName}
                        />
                      )}

                      {/* Concrete non-duplicate answer-backed evidence previews */}
                      {highlightItems.length > 0 && (
                        <div className="mt-4 space-y-3 border-t border-[rgba(243,238,230,0.1)] pt-4">
                          {highlightItems.map((item) => (
                            <div key={item.id}>
                              <p className="text-xs leading-relaxed text-[#C5CDD8]">{item.claim}</p>
                              <EvidenceChip
                                fromAnswers={item.fromAnswers}
                                candidateName={candidate.displayName}
                                anchorName={anchor.displayName}
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-6 pt-4 border-t border-[rgba(243,238,230,0.1)] flex flex-col gap-2.5">
                      <Link
                        to={`/demo/match/${candidate.id}`}
                        className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-[#F3EEE6] px-5 py-2.5 text-sm font-semibold text-[#07090F] no-underline transition-colors hover:bg-[#FF8552]"
                      >
                        <span>Open match</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                      {judgeMode && (
                        <button
                          type="button"
                          onClick={() => setInspectingStudentId(candidate.id)}
                          className="w-full min-h-[40px] rounded-full border border-[rgba(52,209,191,0.38)] bg-[rgba(52,209,191,0.08)] px-4 py-2 text-xs font-medium text-[#6BE5D7] transition-colors hover:bg-[rgba(52,209,191,0.18)]"
                        >
                          See how {candidate.displayName} answered
                        </button>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </DemoShell>
  );
};
