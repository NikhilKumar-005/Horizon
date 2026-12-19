import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { DemoShell } from '@/app/DemoShell';
import { OrbAvatar } from '@/components/ui/OrbAvatar';
import { findStudentById } from '@/data/demoStudents';
import { evaluateComplementaryDynamics } from '@/engine/complementaryDynamics';
import { evaluatePairConfidence } from '@/engine/confidence';
import { evaluateConstraints } from '@/engine/constraints';
import { buildMatchExplanationCard } from '@/engine/explanation';
import { evaluatePhilosophicalAlignment } from '@/engine/philosophicalAlignment';
import { evaluatePracticalFit } from '@/engine/practicalFit';
import { evaluateSharedGround } from '@/engine/sharedGround';
import { ChatComposer } from '@/features/chat/ChatComposer';
import { ChatMessageThread } from '@/features/chat/ChatMessageThread';
import { requestPersonaChatReply } from '@/lib/chatClient';
import { resolveEffectiveAnchor, useDemoStore } from '@/lib/demoStore';
import { useDeviceCapabilities } from '@/lib/useDeviceCapabilities';
import type { StageDiagnostics } from '@/types/horizon';

export const DemoChatPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { reducedMotion } = useDeviceCapabilities();

  const activeUserId = useDemoStore((s) => s.activeUserId);
  const customProfile = useDemoStore((s) => s.customProfile);
  const profileOverrides = useDemoStore((s) => s.profileOverrides);
  const selectedMode = useDemoStore((s) => s.selectedMode);
  const savedChats = useDemoStore((s) => s.savedChats);
  const appendChatMessage = useDemoStore((s) => s.appendChatMessage);
  const judgeMode = useDemoStore((s) => s.judgeMode);
  const setInspectingStudentId = useDemoStore((s) => s.setInspectingStudentId);

  const anchor = resolveEffectiveAnchor({ activeUserId, customProfile, profileOverrides });
  const candidate = id ? findStudentById(id) : undefined;

  const navState = location.state as { draftStarter?: string } | null;
  const [draft, setDraft] = useState(navState?.draftStarter ?? '');
  const [typing, setTyping] = useState(false);

  const mountedRef = useRef(true);
  const threadEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (navState?.draftStarter) {
      setDraft(navState.draftStarter);
    }
  }, [navState?.draftStarter]);

  useEffect(() => {
    document.title = candidate
      ? `Chat with ${candidate.displayName} | HORIZON Demo`
      : 'Simulated Chat | HORIZON Demo';
  }, [candidate]);

  const starters = useMemo(() => {
    if (!anchor || !candidate) return [];
    const cRes = evaluateConstraints(anchor, candidate, selectedMode);
    const sg = evaluateSharedGround(anchor, candidate);
    const pa = evaluatePhilosophicalAlignment(anchor, candidate);
    const cd = evaluateComplementaryDynamics(anchor, candidate);
    const pf = evaluatePracticalFit(anchor, candidate, cRes.sharedModes);
    const evidenceCount =
      sg.evidence.length + pa.evidence.length + cd.evidence.length + pf.evidence.length;
    const conf = evaluatePairConfidence(anchor, candidate, evidenceCount);
    const stages: StageDiagnostics[] = [cRes.stage, sg, pa, cd, pf, conf];
    return buildMatchExplanationCard(anchor, candidate, stages).conversationStarters;
  }, [anchor, candidate, selectedMode]);

  const messages = candidate ? savedChats[candidate.id] ?? [] : [];

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [messages.length, typing, reducedMotion]);

  if (!anchor || !candidate) {
    return (
      <DemoShell>
        <div className="mx-auto max-w-[640px] rounded-3xl border border-[rgba(243,238,230,0.16)] bg-[rgba(14,19,29,0.88)] p-8 text-center">
          <p className="font-tech text-xs uppercase tracking-[0.16em] text-[#EAB47A]">
            Conversation Unavailable
          </p>
          <h1 className="font-editorial mt-2 text-3xl text-[#F3EEE6]">
            Select a student perspective first
          </h1>
          <p className="mt-2 text-sm text-[#C5CDD8]">
            Choose a demo persona or finish your assessment before opening a simulated conversation.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/demo"
              className="min-h-[44px] inline-flex items-center rounded-full bg-[#F3EEE6] px-6 py-2 text-sm font-semibold text-[#07090F] no-underline hover:bg-[#FF8552]"
            >
              Choose a persona →
            </Link>
          </div>
        </div>
      </DemoShell>
    );
  }

  const sendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean = draft.trim();
    if (!clean || typing) return;

    const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    appendChatMessage(candidate.id, {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: clean,
      timestamp: stamp,
    });
    setDraft('');

    const startedAt = Date.now();
    setTyping(true);

    const historySnapshot = [
      ...messages.map((m) => ({ sender: m.sender, text: m.text })),
      { sender: 'user' as const, text: clean },
    ];

    const res = await requestPersonaChatReply({
      candidate,
      history: historySnapshot,
      userMessage: clean,
      turnCount: messages.length,
    });

    const elapsed = Date.now() - startedAt;
    const minPause = reducedMotion ? 0 : 420;
    if (elapsed < minPause) {
      await new Promise<void>((resolve) => {
        window.setTimeout(resolve, minPause - elapsed);
      });
    }

    if (!mountedRef.current) return;
    setTyping(false);

    appendChatMessage(candidate.id, {
      id: `p-${Date.now()}`,
      sender: 'persona',
      text: res.reply,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      source: res.source,
    });
  };

  return (
    <DemoShell>
      <div className="mx-auto max-w-[820px] flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={`/demo/match/${candidate.id}`}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[rgba(243,238,230,0.16)] px-3.5 py-1 text-xs text-[#C5CDD8] no-underline hover:border-[#F3EEE6] hover:text-[#F3EEE6]"
          >
            ← Back to {candidate.displayName}’s match card
          </Link>

          {judgeMode && (
            <button
              type="button"
              onClick={() => setInspectingStudentId(candidate.id)}
              className="min-h-[38px] rounded-full border border-[rgba(234,180,122,0.4)] bg-[rgba(234,180,122,0.1)] px-3.5 py-1 font-tech text-[0.64rem] uppercase tracking-[0.1em] text-[#EAB47A] hover:bg-[rgba(234,180,122,0.2)]"
            >
              See how {candidate.displayName} answered
            </button>
          )}
        </div>

        <section
          aria-label={`Simulated conversation with ${candidate.displayName}`}
          className="flex flex-col rounded-3xl border border-[rgba(243,238,230,0.16)] bg-[rgba(14,19,29,0.9)] shadow-[0_24px_70px_-24px_rgba(0,0,0,0.78)] overflow-hidden"
        >
          <header className="flex flex-col gap-3 border-b border-[rgba(243,238,230,0.1)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
            <div className="flex items-center gap-3.5 min-w-0">
              <OrbAvatar
                signature={candidate.orbSignature}
                secondarySignature={anchor.orbSignature}
                size={48}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-editorial text-2xl sm:text-3xl text-[#F3EEE6]">
                    {candidate.displayName}
                  </h1>
                  <span className="rounded-full border border-[rgba(234,180,122,0.4)] bg-[rgba(234,180,122,0.1)] px-2.5 py-0.5 font-tech text-[0.6rem] uppercase tracking-[0.1em] text-[#EAB47A]">
                    Demo persona: simulated replies
                  </span>
                </div>
                <p className="font-tech text-xs text-[#34D1BF] truncate">
                  {candidate.program} · {candidate.year}
                </p>
              </div>
            </div>
          </header>

          <ChatMessageThread
            messages={messages}
            anchorName={anchor.displayName}
            candidateName={candidate.displayName}
            typing={typing}
            reducedMotion={reducedMotion}
            threadEndRef={threadEndRef}
          />

          <ChatComposer
            inputId={inputId}
            inputRef={inputRef}
            candidateName={candidate.displayName}
            starters={starters}
            draft={draft}
            typing={typing}
            onChangeDraft={setDraft}
            onSubmit={(e) => void sendMessage(e)}
          />
        </section>
      </div>
    </DemoShell>
  );
};
