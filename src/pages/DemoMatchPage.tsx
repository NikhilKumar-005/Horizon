import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { DemoShell } from '@/app/DemoShell';
import { JudgeUnderHoodDrawer } from '@/features/demo/JudgeUnderHoodDrawer';
import { MatchLensTabsPanel } from '@/features/demo/MatchLensTabsPanel';
import { MobileWhatIfSheet } from '@/features/demo/MobileWhatIfSheet';
import { OrbAvatar } from '@/components/ui/OrbAvatar';
import { WhatIfLabPanel } from '@/features/demo/WhatIfLabPanel';
import { DEMO_STUDENTS, findStudentById } from '@/data/demoStudents';
import { evaluateComplementaryDynamics } from '@/engine/complementaryDynamics';
import { evaluatePairConfidence } from '@/engine/confidence';
import { evaluateConstraints } from '@/engine/constraints';
import { buildMatchExplanationCard } from '@/engine/explanation';
import { evaluatePhilosophicalAlignment } from '@/engine/philosophicalAlignment';
import { evaluatePracticalFit } from '@/engine/practicalFit';
import { evaluateDiscoveryMatches } from '@/engine/ranker';
import { evaluateSharedGround } from '@/engine/sharedGround';
import type { StageDiagnostics } from '@/types/horizon';
import { useDeviceCapabilities } from '@/lib/useDeviceCapabilities';
import { requestConfirm } from '@/lib/confirmStore';
import { resolveEffectiveAnchor, useDemoStore, type ProfileOverrides } from '@/lib/demoStore';

export const DemoMatchPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { reducedMotion } = useDeviceCapabilities();

  const activeUserId = useDemoStore((s) => s.activeUserId);
  const customProfile = useDemoStore((s) => s.customProfile);
  const profileOverrides = useDemoStore((s) => s.profileOverrides);
  const selectedMode = useDemoStore((s) => s.selectedMode);
  const judgeMode = useDemoStore((s) => s.judgeMode);
  const setInspectingStudentId = useDemoStore((s) => s.setInspectingStudentId);

  const baseAnchor = useMemo(
    () => resolveEffectiveAnchor({ activeUserId, customProfile, profileOverrides: {} }),
    [activeUserId, customProfile]
  );
  const effectiveAnchor = useMemo(
    () => resolveEffectiveAnchor({ activeUserId, customProfile, profileOverrides }),
    [activeUserId, customProfile, profileOverrides]
  );
  const candidate = id ? findStudentById(id) : undefined;

  const [hoodOpen, setHoodOpen] = useState(false);
  const [mobileWhatIfOpen, setMobileWhatIfOpen] = useState(false);

  useEffect(() => {
    document.title = candidate
      ? `${candidate.displayName} · Match Explanation | HORIZON Demo`
      : 'Match Card | HORIZON Demo';
  }, [candidate]);

  useEffect(() => {
    if (!mobileWhatIfOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileWhatIfOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileWhatIfOpen]);

  const pool = useMemo(() => {
    if (!baseAnchor) return [];
    return DEMO_STUDENTS.filter((s) => s.id !== baseAnchor.id);
  }, [baseAnchor]);

  const baselineDiscovery = useMemo(() => {
    if (!baseAnchor) return null;
    return evaluateDiscoveryMatches(baseAnchor, pool, selectedMode);
  }, [baseAnchor, pool, selectedMode]);

  const liveDiscovery = useMemo(() => {
    if (!effectiveAnchor) return null;
    return evaluateDiscoveryMatches(effectiveAnchor, pool, selectedMode);
  }, [effectiveAnchor, pool, selectedMode]);

  const evaluateProposed = (overrides: ProfileOverrides) => {
    if (!baseAnchor) return [];
    const proposedAnchor = { ...baseAnchor, ...overrides };
    return evaluateDiscoveryMatches(proposedAnchor, pool, selectedMode).matches;
  };

  // Compute pair card & 6-stage diagnostics directly between effectiveAnchor & candidate
  const pairMatch = useMemo(() => {
    if (!effectiveAnchor || !candidate) return null;
    const existingTop = liveDiscovery?.matches.find((m) => m.candidate.id === candidate.id);
    if (existingTop) return existingTop;

    const cRes = evaluateConstraints(effectiveAnchor, candidate, selectedMode);
    const sg = evaluateSharedGround(effectiveAnchor, candidate);
    const pa = evaluatePhilosophicalAlignment(effectiveAnchor, candidate);
    const cd = evaluateComplementaryDynamics(effectiveAnchor, candidate);
    const pf = evaluatePracticalFit(effectiveAnchor, candidate, cRes.sharedModes);
    const evidenceCount =
      sg.evidence.length + pa.evidence.length + cd.evidence.length + pf.evidence.length;
    const conf = evaluatePairConfidence(effectiveAnchor, candidate, evidenceCount);
    const stages: StageDiagnostics[] = [cRes.stage, sg, pa, cd, pf, conf];
    const card = buildMatchExplanationCard(effectiveAnchor, candidate, stages);
    return { candidate, card, stages, internalRankComposite: 0 };
  }, [effectiveAnchor, candidate, liveDiscovery, selectedMode]);

  if (!baseAnchor || !effectiveAnchor || !candidate || !pairMatch) {
    return (
      <DemoShell>
        <div className="mx-auto max-w-[640px] rounded-3xl border border-[rgba(243,238,230,0.16)] bg-[rgba(14,19,29,0.88)] p-8 text-center">
          <p className="font-tech text-xs uppercase tracking-[0.16em] text-[#EAB47A]">
            Match Not Selected
          </p>
          <h1 className="font-editorial mt-2 text-3xl text-[#F3EEE6]">
            Pick a persona or discover matches first
          </h1>
          <p className="mt-2 text-sm text-[#C5CDD8]">
            Choose a fictional student from the portal and run your discovery reveal to open a full
            match explanation.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/demo"
              className="min-h-[44px] inline-flex items-center rounded-full bg-[#F3EEE6] px-6 py-2 text-sm font-semibold text-[#07090F] no-underline hover:bg-[#FF8552]"
            >
              Choose a persona →
            </Link>
            <Link
              to="/demo/discover"
              className="min-h-[44px] inline-flex items-center rounded-full border border-[rgba(52,209,191,0.45)] px-6 py-2 text-sm font-medium text-[#34D1BF] no-underline"
            >
              Top-3 Discover
            </Link>
          </div>
        </div>
      </DemoShell>
    );
  }

  const { card, stages } = pairMatch;

  const handleOpenChat = async (initialStarterPrompt?: string) => {
    const confirmed = await requestConfirm({
      title: `Start a conversation with ${candidate.displayName}?`,
      consequence: `You're about to open a conversation with ${candidate.displayName}. In the real product this shares only what you chose to make quotable.`,
      detail: 'Inside this demo, replies are simulated using only their fictional student profile.',
      confirmLabel: 'Open conversation →',
      cancelLabel: 'Stay on match card',
      tone: 'ember',
    });
    if (!confirmed) return;
    navigate(`/demo/chat/${candidate.id}`, {
      state: initialStarterPrompt ? { draftStarter: initialStarterPrompt } : undefined,
    });
  };

  return (
    <DemoShell>
      <div className="mx-auto w-full min-w-0 max-w-[1180px] grid gap-6 lg:grid-cols-[minmax(0,1.22fr)_minmax(345px,0.92fr)] lg:items-start">
        {/* LEFT COLUMN: Identity + Tabbed 5-Lens Match Card */}
        <div className="min-w-0 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/demo/discover"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[rgba(243,238,230,0.16)] px-3.5 py-1 text-xs text-[#C5CDD8] no-underline hover:border-[#F3EEE6] hover:text-[#F3EEE6]"
            >
              ← Back to Top-3 Reveal
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              {judgeMode && (
                <>
                  <button
                    type="button"
                    onClick={() => setInspectingStudentId(candidate.id)}
                    className="min-h-[38px] rounded-full border border-[rgba(234,180,122,0.4)] bg-[rgba(234,180,122,0.1)] px-3.5 py-1 font-tech text-[0.64rem] uppercase tracking-[0.1em] text-[#EAB47A] hover:bg-[rgba(234,180,122,0.2)]"
                  >
                    See how {candidate.displayName} answered
                  </button>
                  <button
                    type="button"
                    onClick={() => setHoodOpen(true)}
                    className="min-h-[38px] rounded-full border border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.12)] px-3.5 py-1 font-tech text-[0.64rem] uppercase tracking-[0.1em] text-[#6BE5D7] hover:bg-[rgba(52,209,191,0.22)]"
                  >
                    Under the hood · 6 stages
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Mobile/Tablet inline What-If Lab trigger (opens bottom sheet cleanly) */}
          <div className="lg:hidden flex items-center justify-between gap-3 rounded-2xl border border-[rgba(52,209,191,0.3)] bg-[rgba(14,19,29,0.85)] px-4 py-3">
            <span className="text-xs text-[#C5CDD8]">
              Test how different answers shift your Top 3 live
            </span>
            <button
              type="button"
              onClick={() => setMobileWhatIfOpen(true)}
              className="min-h-[36px] shrink-0 rounded-full border border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.14)] px-3.5 py-1 text-xs font-medium text-[#6BE5D7]"
            >
              Open What-If Lab
            </button>
          </div>

          {/* Hero Match Card Container */}
          <article
            aria-label={`Match explanation for ${candidate.displayName}`}
            className="min-w-0 overflow-hidden rounded-3xl border border-[rgba(243,238,230,0.16)] bg-[rgba(14,19,29,0.9)] shadow-[0_24px_70px_-24px_rgba(0,0,0,0.75)]"
          >
            {/* Card Identity Header */}
            <header className="border-b border-[rgba(243,238,230,0.1)] p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-4">
                  <OrbAvatar
                    signature={effectiveAnchor.orbSignature}
                    secondarySignature={candidate.orbSignature}
                    size={62}
                  />
                  <div>
                    <p className="font-tech text-[0.68rem] uppercase tracking-[0.15em] text-[#34D1BF]">
                      {card.headline} · Signal: {card.evidenceTierLabel}
                    </p>
                    <h1 className="font-editorial mt-1 text-3xl sm:text-4xl text-[#F3EEE6]">
                      {candidate.displayName}
                    </h1>
                    <p className="font-tech mt-1 text-xs text-[#A8B1BE]">
                      {candidate.program} · {candidate.year} · {candidate.mbti}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void handleOpenChat()}
                  className="min-h-[46px] shrink-0 rounded-full bg-[#EB6B3A] px-6 py-2.5 text-sm font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552]"
                >
                  Open chat with {candidate.displayName} →
                </button>
              </div>

              <p className="mt-5 rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.62)] p-4 text-sm leading-relaxed text-[#F3EEE6]">
                {card.whyMightConnect}
              </p>
            </header>

            <MatchLensTabsPanel
              card={card}
              anchorName={effectiveAnchor.displayName}
              candidateName={candidate.displayName}
              reducedMotion={reducedMotion}
              onTryStarterInChat={(prompt) => void handleOpenChat(prompt)}
            />
          </article>
        </div>

        {/* RIGHT STICKY SIDEBAR (Desktop What-If Lab) */}
        <aside
          aria-label="What-If simulation panel"
          className="hidden lg:block sticky top-20 rounded-3xl border border-[rgba(243,238,230,0.14)] bg-[rgba(14,19,29,0.88)] p-6 max-h-[calc(100vh-6.5rem)] overflow-y-auto"
        >
          <WhatIfLabPanel
            baseAnchor={baseAnchor}
            effectiveAnchor={effectiveAnchor}
            currentCandidateId={candidate.id}
            baselineTop3={baselineDiscovery?.matches ?? []}
            liveTop3={liveDiscovery?.matches ?? []}
            evaluateProposed={evaluateProposed}
            reducedMotion={reducedMotion}
          />
        </aside>
      </div>

      <MobileWhatIfSheet
        open={mobileWhatIfOpen}
        onClose={() => setMobileWhatIfOpen(false)}
        baseAnchor={baseAnchor}
        effectiveAnchor={effectiveAnchor}
        currentCandidateId={candidate.id}
        baselineTop3={baselineDiscovery?.matches ?? []}
        liveTop3={liveDiscovery?.matches ?? []}
        evaluateProposed={evaluateProposed}
        reducedMotion={reducedMotion}
      />

      {/* Judge Mode Under-the-Hood 6-Stage Drawer */}
      <JudgeUnderHoodDrawer
        open={hoodOpen}
        onClose={() => setHoodOpen(false)}
        candidateName={candidate.displayName}
        anchorName={effectiveAnchor.displayName}
        stages={stages}
        reducedMotion={reducedMotion}
      />
    </DemoShell>
  );
};
