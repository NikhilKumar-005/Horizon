import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { DemoShell } from '@/app/DemoShell';
import { JudgeUnderHoodDrawer } from '@/features/demo/JudgeUnderHoodDrawer';
import { MatchLensTabsPanel } from '@/features/demo/MatchLensTabsPanel';
import { MobileWhatIfSheet } from '@/features/demo/MobileWhatIfSheet';
import { OrbAvatar } from '@/components/ui/OrbAvatar';
import { WhatIfLabPanel } from '@/features/demo/WhatIfLabPanel';
import {
  useInitialDiscoveryQuery,
  usePersonaSignalAnalysisQuery,
} from '@/features/demo/useDiscoveryQueries';
import { findStudentById } from '@/data/demoStudents';
import { useDeviceCapabilities } from '@/lib/useDeviceCapabilities';
import { requestConfirm } from '@/lib/confirmStore';
import { resolveEffectiveAnchor, useDemoStore } from '@/lib/demoStore';

export const DemoMatchPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { reducedMotion } = useDeviceCapabilities();

  const activeUserId = useDemoStore((s) => s.activeUserId);
  const customProfile = useDemoStore((s) => s.customProfile);
  const profileOverrides = useDemoStore((s) => s.profileOverrides);
  const selectedMode = useDemoStore((s) => s.selectedMode);
  const discoveredResult = useDemoStore((s) => s.discoveredResult);
  const activeWhatIfPresetKey = useDemoStore((s) => s.activeWhatIfPresetKey);
  const judgeMode = useDemoStore((s) => s.judgeMode);
  const ruleFeedback = useDemoStore((s) => s.ruleFeedback);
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
  const hasOverrides = Object.keys(profileOverrides).length > 0;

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

  const baselineQuery = useInitialDiscoveryQuery(
    baseAnchor,
    selectedMode,
    false,
    null,
    Boolean(baseAnchor)
  );
  const liveQuery = useInitialDiscoveryQuery(
    effectiveAnchor,
    selectedMode,
    hasOverrides,
    activeWhatIfPresetKey,
    Boolean(effectiveAnchor) && hasOverrides
  );
  const analyzeQuery = usePersonaSignalAnalysisQuery(effectiveAnchor);

  const activeDiscovery = hasOverrides
    ? discoveredResult ?? liveQuery.data?.discovery
    : discoveredResult ?? baselineQuery.data?.discovery;

  const baselineMatches = baselineQuery.data?.discovery.matches ?? [];
  const liveMatches = activeDiscovery?.matches ?? baselineMatches;

  const pairMatch = useMemo(() => {
    if (!effectiveAnchor || !candidate) return null;
    return liveMatches.find((m) => m.candidate.id === candidate.id) ?? null;
  }, [effectiveAnchor, candidate, liveMatches]);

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

          <article
            aria-label={`Match explanation for ${candidate.displayName}`}
            className="min-w-0 overflow-hidden rounded-3xl border border-[rgba(243,238,230,0.16)] bg-[rgba(14,19,29,0.9)] shadow-[0_24px_70px_-24px_rgba(0,0,0,0.75)]"
          >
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

        <aside
          aria-label="What-If simulation panel"
          className="hidden lg:block sticky top-20 rounded-3xl border border-[rgba(243,238,230,0.14)] bg-[rgba(14,19,29,0.88)] p-6 max-h-[calc(100vh-6.5rem)] overflow-y-auto"
        >
          <WhatIfLabPanel
            baseAnchor={baseAnchor}
            effectiveAnchor={effectiveAnchor}
            currentCandidateId={candidate.id}
            baselineTop3={baselineMatches}
            liveTop3={liveMatches}
            selectedMode={selectedMode}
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
        baselineTop3={baselineMatches}
        liveTop3={liveMatches}
        selectedMode={selectedMode}
        reducedMotion={reducedMotion}
      />

      <JudgeUnderHoodDrawer
        open={hoodOpen}
        onClose={() => setHoodOpen(false)}
        candidateName={candidate.displayName}
        anchorName={effectiveAnchor.displayName}
        stages={stages}
        reducedMotion={reducedMotion}
        signalAnalysis={analyzeQuery.data?.analysis ?? null}
        engineSource={
          (hasOverrides ? liveQuery.data?.source : baselineQuery.data?.source) ?? 'precomputed'
        }
        ruleFeedback={ruleFeedback}
      />
    </DemoShell>
  );
};
