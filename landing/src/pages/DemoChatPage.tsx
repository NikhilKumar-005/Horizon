import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useLocation, useParams } from 'react-router-dom';
import { DemoShell } from '../components/demo/DemoShell';
import { OrbAvatar } from '../components/demo/OrbAvatar';
import { findStudentById } from '../data/demoStudents';
import { requestPersonaChatReply } from '../engine/chatClient';
import { evaluateComplementaryDynamics } from '../engine/complementaryDynamics';
import { evaluatePairConfidence } from '../engine/confidence';
import { evaluateConstraints } from '../engine/constraints';
import { buildMatchExplanationCard } from '../engine/explanation';
import { evaluatePhilosophicalAlignment } from '../engine/philosophicalAlignment';
import { evaluatePracticalFit } from '../engine/practicalFit';
import { evaluateSharedGround } from '../engine/sharedGround';
import type { StageDiagnostics } from '../engine/types';
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities';
import { resolveEffectiveAnchor, useDemoStore } from '../store/demoStore';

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

        {/* Chat Container */}
        <section
          aria-label={`Simulated conversation with ${candidate.displayName}`}
          className="flex flex-col rounded-3xl border border-[rgba(243,238,230,0.16)] bg-[rgba(14,19,29,0.9)] shadow-[0_24px_70px_-24px_rgba(0,0,0,0.78)] overflow-hidden"
        >
          {/* Chat Header */}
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

          {/* Messages Thread */}
          <div
            aria-live="polite"
            className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6 max-h-[430px] min-h-[260px]"
          >
            {messages.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[rgba(243,238,230,0.16)] bg-[rgba(7,9,15,0.52)] p-6 text-center space-y-2">
                <p className="font-editorial text-xl text-[#F3EEE6]">
                  Start an unhurried first thread
                </p>
                <p className="mx-auto max-w-[44ch] text-xs leading-relaxed text-[#A8B1BE]">
                  Tap one of the grounded conversation starters below or type naturally —{' '}
                  {candidate.displayName} only replies using details from their fictional Horizon
                  Demo University profile.
                </p>
              </div>
            ) : (
              messages.map((m) => {
                const isUser = m.sender === 'user';
                return (
                  <motion.div
                    key={m.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className={`group flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        isUser
                          ? 'border border-[rgba(235,107,58,0.4)] bg-[rgba(235,107,58,0.16)] text-[#F3EEE6]'
                          : 'border border-[rgba(52,209,191,0.28)] bg-[rgba(7,9,15,0.8)] text-[#F3EEE6]'
                      }`}
                    >
                      <p className="font-tech mb-1 text-[0.58rem] uppercase tracking-[0.12em] text-[#A8B1BE]">
                        {isUser ? anchor.displayName : candidate.displayName}
                        {!isUser && m.source && (
                          <span className="ml-2 text-[#6FB8B0]">
                            · {m.source === 'llm' ? 'Live simulated' : 'Offline scripted'}
                          </span>
                        )}
                      </p>
                      <p>{m.text}</p>
                    </div>
                    <span className="mt-1 px-1 font-tech text-[0.58rem] text-[#7C8798] opacity-75 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      {m.timestamp}
                    </span>
                  </motion.div>
                );
              })
            )}

            {/* Gentle in-chat note after >= 6 messages */}
            {messages.length >= 6 && (
              <div
                role="note"
                className="mx-auto max-w-[46ch] rounded-2xl border border-[rgba(234,180,122,0.3)] bg-[rgba(234,180,122,0.08)] px-4 py-2.5 text-center text-xs text-[#EAB47A]"
              >
                In the real HORIZON, this is where you’d decide to meet for coffee or a study
                session.
              </div>
            )}

            {typing && (
              <div
                role="status"
                aria-label={`${candidate.displayName} is typing`}
                className="flex items-start"
              >
                <div className="inline-flex items-center gap-1.5 rounded-2xl border border-[rgba(52,209,191,0.24)] bg-[rgba(7,9,15,0.8)] px-4 py-3">
                  {[0, 1, 2].map((dot) => (
                    <motion.span
                      key={dot}
                      animate={
                        reducedMotion
                          ? undefined
                          : { opacity: [0.35, 1, 0.35], y: [0, -2.5, 0] }
                      }
                      transition={{
                        duration: 0.9,
                        repeat: Infinity,
                        delay: dot * 0.16,
                      }}
                      className="h-2 w-2 rounded-full bg-[#34D1BF]"
                    />
                  ))}
                </div>
              </div>
            )}

            <div ref={threadEndRef} />
          </div>

          {/* Starter Chips + Input Composer */}
          <form
            onSubmit={(e) => void sendMessage(e)}
            className="border-t border-[rgba(243,238,230,0.1)] bg-[rgba(7,9,15,0.45)] p-4 sm:p-5 space-y-3"
          >
            {starters.length > 0 && (
              <div className="space-y-1.5">
                <p className="font-tech text-[0.6rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
                  Tap a conversation starter from your match card
                </p>
                <div className="flex flex-wrap gap-2">
                  {starters.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setDraft(st.prompt);
                        inputRef.current?.focus();
                      }}
                      className="min-h-[34px] max-w-full rounded-full border border-[rgba(235,107,58,0.32)] bg-[rgba(235,107,58,0.08)] px-3 py-1 text-left text-xs text-[#F3EEE6] hover:border-[#FF8552] hover:bg-[rgba(235,107,58,0.16)] truncate"
                      title={st.prompt}
                    >
                      {st.prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor={inputId} className="sr-only">
                Message {candidate.displayName}
              </label>
              <input
                ref={inputRef}
                id={inputId}
                type="text"
                maxLength={500}
                disabled={typing}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Write to ${candidate.displayName}…`}
                className="flex-1 min-h-[44px] rounded-full border border-[rgba(243,238,230,0.2)] bg-[rgba(14,19,29,0.9)] px-4 text-sm text-[#F3EEE6] placeholder:text-[#7C8798] disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={typing || draft.trim().length === 0}
                className="min-h-[44px] shrink-0 rounded-full bg-[#F3EEE6] px-6 py-2 text-xs font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552] disabled:opacity-45"
              >
                Send message
              </button>
            </div>
          </form>
        </section>
      </div>
    </DemoShell>
  );
};
