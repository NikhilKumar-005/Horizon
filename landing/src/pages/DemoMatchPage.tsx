import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { DemoShell } from '../components/demo/DemoShell';
import { EvidenceChip } from '../components/demo/EvidenceChip';
import { JudgeUnderHoodDrawer } from '../components/demo/JudgeUnderHoodDrawer';
import { OrbAvatar } from '../components/demo/OrbAvatar';
import { WhatIfLabPanel } from '../components/demo/WhatIfLabPanel';
import { DEMO_STUDENTS, findStudentById } from '../data/demoStudents';
import { evaluateComplementaryDynamics } from '../engine/complementaryDynamics';
import { evaluatePairConfidence } from '../engine/confidence';
import { evaluateConstraints } from '../engine/constraints';
import { buildMatchExplanationCard } from '../engine/explanation';
import { evaluatePhilosophicalAlignment } from '../engine/philosophicalAlignment';
import { evaluatePracticalFit } from '../engine/practicalFit';
import { evaluateDiscoveryMatches } from '../engine/ranker';
import { evaluateSharedGround } from '../engine/sharedGround';
import type { StageDiagnostics } from '../engine/types';
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities';
import { requestConfirm } from '../store/confirmStore';
import { resolveEffectiveAnchor, useDemoStore, type ProfileOverrides } from '../store/demoStore';

const MATCH_LENS_TABS = [
  { id: 'sharedGround', label: 'Shared Ground' },
  { id: 'alignedPerspectives', label: 'Aligned Perspectives' },
  { id: 'complementaryDynamics', label: 'Complementary & Differences' },
  { id: 'practicalReadiness', label: 'Practical Readiness' },
  { id: 'conversationStarters', label: 'Conversation Starters' },
] as const;

type MatchLensTabId = (typeof MATCH_LENS_TABS)[number]['id'];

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

  const [activeTab, setActiveTab] = useState<MatchLensTabId>('sharedGround');
  const [hoodOpen, setHoodOpen] = useState(false);
  const [mobileWhatIfOpen, setMobileWhatIfOpen] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabListId = useId();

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
  const currentTabIndex = MATCH_LENS_TABS.findIndex((t) => t.id === activeTab);

  const selectTabByIdx = (idx: number, focus = false) => {
    const safe = (idx + MATCH_LENS_TABS.length) % MATCH_LENS_TABS.length;
    setActiveTab(MATCH_LENS_TABS[safe].id);
    const btn = tabRefs.current[safe];
    if (btn) {
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (focus) btn.focus();
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectTabByIdx(currentTabIndex + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectTabByIdx(currentTabIndex - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectTabByIdx(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectTabByIdx(MATCH_LENS_TABS.length - 1, true);
    }
  };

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

            {/* Sliding-underline ARIA Tabs */}
            <div
              role="tablist"
              id={tabListId}
              aria-label="Match card sections"
              onKeyDown={handleTabKeyDown}
              className="tab-scroll-mask flex overflow-x-auto border-b border-[rgba(243,238,230,0.12)] px-4 sm:px-8 scrollbar-none"
            >
              {MATCH_LENS_TABS.map((tab, idx) => {
                const selected = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`match-tab-${tab.id}`}
                    aria-selected={selected}
                    aria-controls={`match-panel-${tab.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative shrink-0 whitespace-nowrap px-3.5 py-4 text-xs sm:text-sm font-medium transition-colors ${
                      selected ? 'text-[#F3EEE6]' : 'text-[#A8B1BE] hover:text-[#E3E7EE]'
                    }`}
                  >
                    {tab.label}
                    {selected && (
                      <motion.span
                        layoutId="demo-match-tab-underline"
                        transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-[#EB6B3A] to-[#34D1BF]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Crossfading Tab Panel */}
            <div className="p-6 sm:p-8 min-h-[280px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  role="tabpanel"
                  id={`match-panel-${activeTab}`}
                  aria-labelledby={`match-tab-${activeTab}`}
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-4"
                >
                  {activeTab === 'sharedGround' && (
                    <>
                      {card.sharedGround.length === 0 ? (
                        <p className="rounded-2xl border border-dashed border-[rgba(243,238,230,0.16)] p-5 text-sm text-[#A8B1BE]">
                          Few overlapping surface hobbies here — this introduction leans more on
                          complementary pacing and underlying values.
                        </p>
                      ) : (
                        card.sharedGround.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.62)] p-4 sm:p-5"
                          >
                            <p className="text-sm leading-relaxed text-[#F3EEE6]">{item.claim}</p>
                            <EvidenceChip
                              fromAnswers={item.fromAnswers}
                              candidateName={candidate.displayName}
                              anchorName={effectiveAnchor.displayName}
                            />
                          </div>
                        ))
                      )}
                    </>
                  )}

                  {activeTab === 'alignedPerspectives' && (
                    <>
                      {card.alignedPerspectives.length === 0 ? (
                        <p className="rounded-2xl border border-dashed border-[rgba(243,238,230,0.16)] p-5 text-sm text-[#A8B1BE]">
                          Limited explicit philosophical overlap captured yet — check Complementary
                          &amp; Differences for how differing views might spark curiosity.
                        </p>
                      ) : (
                        card.alignedPerspectives.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.62)] p-4 sm:p-5"
                          >
                            <p className="text-sm leading-relaxed text-[#F3EEE6]">{item.claim}</p>
                            <EvidenceChip
                              fromAnswers={item.fromAnswers}
                              candidateName={candidate.displayName}
                              anchorName={effectiveAnchor.displayName}
                            />
                          </div>
                        ))
                      )}
                    </>
                  )}

                  {activeTab === 'complementaryDynamics' && (
                    <div className="space-y-4">
                      {card.complementaryDynamics.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-2xl border border-[rgba(52,209,191,0.22)] bg-[rgba(7,9,15,0.62)] p-4 sm:p-5"
                        >
                          <p className="font-tech text-[0.6rem] uppercase tracking-[0.12em] text-[#34D1BF] mb-1">
                            Complementary Dynamic
                          </p>
                          <p className="text-sm leading-relaxed text-[#F3EEE6]">{item.claim}</p>
                          <EvidenceChip
                            fromAnswers={item.fromAnswers}
                            candidateName={candidate.displayName}
                            anchorName={effectiveAnchor.displayName}
                          />
                        </div>
                      ))}

                      {card.differencesToNotice.length > 0 && (
                        <div className="space-y-3 pt-2">
                          <p className="font-tech text-[0.64rem] uppercase tracking-[0.14em] text-[#EAB47A]">
                            Differences Worth Exploring Candidly
                          </p>
                          {card.differencesToNotice.map((diff) => (
                            <div
                              key={diff.id}
                              className="rounded-2xl border border-[rgba(234,180,122,0.3)] bg-[rgba(234,180,122,0.06)] p-4"
                            >
                              <p className="text-sm leading-relaxed text-[#F3EEE6]">{diff.claim}</p>
                              <EvidenceChip
                                fromAnswers={diff.fromAnswers}
                                candidateName={candidate.displayName}
                                anchorName={effectiveAnchor.displayName}
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {card.complementaryDynamics.length === 0 &&
                        card.differencesToNotice.length === 0 && (
                          <p className="rounded-2xl border border-dashed border-[rgba(243,238,230,0.16)] p-5 text-sm text-[#A8B1BE]">
                            Neither major clashes nor stark stylistic polarities stood out for this
                            pair.
                          </p>
                        )}
                    </div>
                  )}

                  {activeTab === 'practicalReadiness' && (
                    <>
                      {card.practicalReadiness.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.62)] p-4 sm:p-5"
                        >
                          <p className="text-sm leading-relaxed text-[#F3EEE6]">{item.claim}</p>
                          <EvidenceChip
                            fromAnswers={item.fromAnswers}
                            candidateName={candidate.displayName}
                            anchorName={effectiveAnchor.displayName}
                          />
                        </div>
                      ))}
                    </>
                  )}

                  {activeTab === 'conversationStarters' && (
                    <div className="space-y-4">
                      {card.conversationStarters.map((starter) => (
                        <div
                          key={starter.id}
                          className="rounded-2xl border border-[rgba(235,107,58,0.28)] bg-[rgba(7,9,15,0.65)] p-4 sm:p-5"
                        >
                          <p className="text-sm sm:text-base font-medium leading-relaxed text-[#F3EEE6]">
                            {starter.prompt}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <EvidenceChip
                              fromAnswers={starter.fromAnswers}
                              candidateName={candidate.displayName}
                              anchorName={effectiveAnchor.displayName}
                            />
                            <button
                              type="button"
                              onClick={() => void handleOpenChat(starter.prompt)}
                              className="min-h-[34px] rounded-full border border-[rgba(52,209,191,0.4)] bg-[rgba(52,209,191,0.1)] px-3 py-1 text-xs font-medium text-[#6BE5D7] hover:bg-[rgba(52,209,191,0.2)]"
                            >
                              Try in chat →
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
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

      {/* MOBILE BOTTOM SHEET: What-If Lab */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {mobileWhatIfOpen && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="What-If simulation lab"
                className="lg:hidden fixed inset-0 z-[75] flex flex-col justify-end"
              >
                <div
                  onClick={() => setMobileWhatIfOpen(false)}
                  className="absolute inset-0 bg-[rgba(5,7,12,0.75)] backdrop-blur-sm"
                />
                <motion.div
                  initial={reducedMotion ? false : { y: '100%' }}
                  animate={{ y: 0 }}
                  exit={reducedMotion ? undefined : { y: '100%' }}
                  transition={{ duration: reducedMotion ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className="relative max-h-[84vh] overflow-y-auto rounded-t-3xl border-t border-[rgba(243,238,230,0.2)] bg-[#0E131D] p-5 pb-10"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-tech text-[0.66rem] uppercase tracking-[0.14em] text-[#34D1BF]">
                      What-If Simulation Lab
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileWhatIfOpen(false)}
                      className="min-h-[38px] rounded-full border border-[rgba(243,238,230,0.22)] px-4 py-1 text-xs text-[#F3EEE6]"
                    >
                      Close
                    </button>
                  </div>
                  <WhatIfLabPanel
                    baseAnchor={baseAnchor}
                    effectiveAnchor={effectiveAnchor}
                    currentCandidateId={candidate.id}
                    baselineTop3={baselineDiscovery?.matches ?? []}
                    liveTop3={liveDiscovery?.matches ?? []}
                    evaluateProposed={evaluateProposed}
                    reducedMotion={reducedMotion}
                  />
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}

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
