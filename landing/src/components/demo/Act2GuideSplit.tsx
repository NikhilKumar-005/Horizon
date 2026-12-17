import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  GUIDE_TOPIC_FLOW,
  pickOpeningGuidePrompt,
  stanceAcknowledgmentReply,
  type GuideTopicId,
} from '../../engine/guideFallback';
import { GUIDE_AUTOFILL_SEQUENCE } from '../../data/guideAutofillSample';
import { requestGuideTurnWithFallback } from '../../engine/guideClient';
import type {
  InsightTheme,
  MbtiDimension,
  StancePosition,
  StudentInsight,
} from '../../engine/types';
import { requestConfirm } from '../../store/confirmStore';
import { useDemoStore } from '../../store/demoStore';
import { Act2EvidencePanel } from './Act2EvidencePanel';
import { InlineStanceCard } from './InlineStanceCard';

interface Act2GuideSplitProps {
  reducedMotion: boolean;
  onBackToAct1: () => void;
  onProceedToAct3: () => void;
  onExchangeProgress?: (exchangeCount: number) => void;
}

const GuideOrb: React.FC<{ thinking: boolean; reducedMotion: boolean }> = ({
  thinking,
  reducedMotion,
}) => (
  <motion.div
    aria-hidden="true"
    animate={
      reducedMotion
        ? undefined
        : thinking
          ? { scale: [1, 1.12, 1], opacity: [0.85, 1, 0.85] }
          : { scale: [1, 1.04, 1], opacity: [0.9, 1, 0.9] }
    }
    transition={{
      duration: thinking ? 1.15 : 3.8,
      repeat: Infinity,
      ease: 'easeInOut',
    }}
    className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
    style={{
      background:
        'radial-gradient(circle at 38% 34%, #F3EEE6 0%, #EB6B3A 38%, #34D1BF 84%, #07090F 100%)',
      boxShadow: thinking
        ? '0 0 24px rgba(52, 209, 191, 0.55), 0 0 12px rgba(235, 107, 58, 0.45)'
        : '0 0 16px rgba(235, 107, 58, 0.28)',
    }}
  >
    <span className="h-[1px] w-7 bg-[rgba(243,238,230,0.45)]" />
  </motion.div>
);

export const Act2GuideSplit: React.FC<Act2GuideSplitProps> = ({
  reducedMotion,
  onBackToAct1,
  onProceedToAct3,
  onExchangeProgress,
}) => {
  const mbtiResult = useDemoStore((s) => s.assessment.mbti.result);
  const messages = useDemoStore((s) => s.assessment.guide.messages);
  const coveredTopics = useDemoStore((s) => s.assessment.guide.coveredTopics);
  const insights = useDemoStore((s) => s.assessment.guide.insights);
  const stances = useDemoStore((s) => s.assessment.guide.stances);
  const exchangeCount = useDemoStore((s) => s.assessment.guide.exchangeCount);
  const crisisTriggered = useDemoStore((s) => s.assessment.guide.crisisTriggered);
  const pendingCrossCheck = useDemoStore((s) => s.assessment.guide.pendingCrossCheck);

  const appendGuideMessage = useDemoStore((s) => s.appendGuideMessage);
  const addCoveredTopic = useDemoStore((s) => s.addCoveredTopic);
  const upsertInsight = useDemoStore((s) => s.upsertInsight);
  const updateInsight = useDemoStore((s) => s.updateInsight);
  const removeInsight = useDemoStore((s) => s.removeInsight);
  const upsertStance = useDemoStore((s) => s.upsertStance);
  const markStanceMessageAnswered = useDemoStore((s) => s.markStanceMessageAnswered);
  const removeStance = useDemoStore((s) => s.removeStance);
  const incrementGuideExchange = useDemoStore((s) => s.incrementGuideExchange);
  const setGuideCrisisTriggered = useDemoStore((s) => s.setGuideCrisisTriggered);
  const setPendingCrossCheck = useDemoStore((s) => s.setPendingCrossCheck);
  const clearGuideSession = useDemoStore((s) => s.clearGuideSession);
  const clearAssessmentDirty = useDemoStore((s) => s.clearAssessmentDirty);
  const judgeMode = useDemoStore((s) => s.judgeMode);

  const [currentTopic, setCurrentTopic] = useState<GuideTopicId>('values');
  const [usedDeepTopics, setUsedDeepTopics] = useState<string[]>([]);
  const [crossCheckedDims, setCrossCheckedDims] = useState<MbtiDimension[]>([]);
  const [draft, setDraft] = useState('');
  const [thinking, setThinking] = useState(false);
  const [autofilling, setAutofilling] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [guideSource, setGuideSource] = useState<'initial' | 'api' | 'fallback' | 'safety'>('initial');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);
  const mountedRef = useRef(true);
  const autofillTokenRef = useRef(0);
  const textareaId = useId();

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      autofillTokenRef.current += 1;
    };
  }, []);

  useEffect(() => {
    if (initializedRef.current || messages.length > 0) return;
    initializedRef.current = true;
    const { prompt, topic } = pickOpeningGuidePrompt(mbtiResult);
    setCurrentTopic(topic);
    appendGuideMessage({
      id: `guide-open-${Date.now()}`,
      sender: 'guide',
      text: prompt,
      topic,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  }, [appendGuideMessage, mbtiResult, messages.length]);

  useEffect(() => {
    onExchangeProgress?.(exchangeCount);
  }, [exchangeCount, onExchangeProgress]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [messages.length, thinking, reducedMotion]);

  // Esc closes mobile evidence drawer
  useEffect(() => {
    if (!mobileSheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileSheetOpen]);

  const handleDraftChange = (val: string) => {
    setDraft(val);
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(220, Math.max(84, el.scrollHeight))}px`;
  };

  const emittedStanceIds = messages
    .filter((m) => m.stanceCard?.statementId)
    .map((m) => m.stanceCard!.statementId);

  const coveredThemes: InsightTheme[] = GUIDE_TOPIC_FLOW.filter((n) =>
    coveredTopics.includes(n.topic)
  ).map((n) => n.theme);

  const activeTheme = GUIDE_TOPIC_FLOW.find((n) => n.topic === currentTopic)?.theme;

  const runTurn = async (
    userText: string,
    actionChip?: 'skip' | 'rather_not_say' | 'switch_topic'
  ) => {
    if (thinking || autofilling || crisisTriggered) return;
    const cleanText = userText.trim();
    if (!actionChip && !cleanText) return;

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const chipDisplay: Record<NonNullable<typeof actionChip>, string> = {
      skip: 'Skip this one',
      rather_not_say: 'I’d rather not say',
      switch_topic: 'Ask me something different',
    };

    const outgoingText = actionChip ? chipDisplay[actionChip] : cleanText;

    appendGuideMessage({
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: outgoingText,
      topic: currentTopic,
      timestamp: nowLabel,
    });

    if (!actionChip) {
      setDraft('');
      if (textareaRef.current) textareaRef.current.style.height = '84px';
    }

    const startedAt = Date.now();
    setThinking(true);

    const conversationHistory = [
      ...messages.map((m) => ({
        sender: m.sender,
        text: m.text,
        topic: m.topic,
      })),
      {
        sender: 'user' as const,
        text: outgoingText,
        topic: currentTopic,
      },
    ];

    const result = await requestGuideTurnWithFallback({
      userText: cleanText,
      actionChip,
      currentTopic,
      coveredTopics,
      usedDeepFollowUpTopics: usedDeepTopics,
      exchangeCount,
      mbtiResult,
      crossCheckedDims,
      resolvingCrossCheckDim: pendingCrossCheck?.dimension ?? null,
      emittedStanceIds,
      conversation: conversationHistory,
    });

    const elapsedMs = Date.now() - startedAt;
    const targetMinMs = reducedMotion ? 0 : result.crisisTriggered ? 160 : 380;
    if (elapsedMs < targetMinMs) {
      await new Promise<void>((resolve) => {
        window.setTimeout(resolve, targetMinMs - elapsedMs);
      });
    }

    if (!mountedRef.current) return;
    setThinking(false);
    setGuideSource(result.source);

    if (result.crisisTriggered) {
      setGuideCrisisTriggered(true);
      appendGuideMessage({
        id: `guide-crisis-${Date.now()}`,
        sender: 'guide',
        text: result.guideReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      return;
    }

    if (result.markTopicCovered) addCoveredTopic(result.markTopicCovered);
    if (result.markDeepUsed) setUsedDeepTopics((prev) => [...prev, result.markDeepUsed!]);
    result.extractedInsights.forEach((ins) => upsertInsight(ins));

    if (result.crossCheckTriggeredDim) {
      const dim = result.crossCheckTriggeredDim;
      setCrossCheckedDims((prev) => [...prev, dim]);
      setPendingCrossCheck({
        dimension: dim,
        testPole: mbtiResult?.dims[dim].pole ?? '?',
        storySignal: 'Story tone differed from sketch',
      });
    }
    if (result.resolvedCrossCheckDim) {
      setPendingCrossCheck(null);
    }

    if (!actionChip) {
      incrementGuideExchange();
    }
    setCurrentTopic(result.nextTopic);

    const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (result.emitStanceCard) {
      if (result.reflectionOnly) {
        appendGuideMessage({
          id: `guide-ref-${Date.now()}`,
          sender: 'guide',
          text: `${result.reflectionOnly} Before the next story, where do you land on this?`,
          topic: result.nextTopic,
          timestamp: stamp,
        });
      }
      appendGuideMessage({
        id: `stance-${result.emitStanceCard.statementId}-${Date.now()}`,
        sender: 'stance',
        text: result.emitStanceCard.statement,
        topic: result.nextTopic,
        timestamp: stamp,
        stanceCard: {
          statementId: result.emitStanceCard.statementId,
          statement: result.emitStanceCard.statement,
          answered: false,
        },
      });
    } else {
      appendGuideMessage({
        id: `guide-${Date.now()}`,
        sender: 'guide',
        text: result.guideReply,
        topic: result.nextTopic,
        timestamp: stamp,
      });
    }
  };

  const handleSaveInlineStance = (
    statementId: string,
    statement: string,
    position: StancePosition,
    reasoning: string
  ) => {
    upsertStance({
      statementId,
      statement,
      position,
      reasoning,
      visibility: 'matching_only',
    });
    markStanceMessageAnswered(statementId);
    incrementGuideExchange();

    const ack = stanceAcknowledgmentReply(position, reasoning, currentTopic);
    appendGuideMessage({
      id: `guide-ack-${Date.now()}`,
      sender: 'guide',
      text: ack,
      topic: currentTopic,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  };

  const handleFlagNotRight = (ins: StudentInsight) => {
    setMobileSheetOpen(false);
    appendGuideMessage({
      id: `guide-clarify-${Date.now()}`,
      sender: 'guide',
      text: `Thanks for catching that — when I wrote “${ins.interpretation}”, I missed the nuance. How would you put what you meant in your own words?`,
      topic: currentTopic,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleAutofillSampleConversation = async () => {
    if (autofilling) {
      autofillTokenRef.current += 1;
      setAutofilling(false);
      setThinking(false);
      return;
    }

    if (insights.length > 0 || stances.length > 0 || exchangeCount > 0) {
      const ok = await requestConfirm({
        title: 'Autofill a sample conversation?',
        consequence:
          'This replaces your current Act 2 replies so you can preview the full result in seconds — you can still edit any card afterward.',
        confirmLabel: 'Stream sample',
        cancelLabel: 'Keep current',
        tone: 'teal',
      });
      if (!ok || !mountedRef.current) return;
    }

    const token = autofillTokenRef.current + 1;
    autofillTokenRef.current = token;
    const stepPause = (ms: number) =>
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, reducedMotion ? 10 : ms);
      });

    clearGuideSession();
    setUsedDeepTopics([]);
    setCrossCheckedDims([]);
    setPendingCrossCheck(null);
    setGuideSource('fallback');
    setAutofilling(true);

    const { prompt: openPrompt, topic: openTopic } = pickOpeningGuidePrompt(mbtiResult);
    setCurrentTopic(openTopic);
    appendGuideMessage({
      id: `guide-open-${Date.now()}`,
      sender: 'guide',
      text: openPrompt,
      topic: openTopic,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    await stepPause(160);
    if (!mountedRef.current || autofillTokenRef.current !== token) return;

    for (let i = 0; i < GUIDE_AUTOFILL_SEQUENCE.length; i += 1) {
      if (!mountedRef.current || autofillTokenRef.current !== token) return;
      const step = GUIDE_AUTOFILL_SEQUENCE[i];
      const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (step.guidePrompt && i > 0) {
        appendGuideMessage({
          id: `guide-auto-q-${step.id}-${Date.now()}`,
          sender: 'guide',
          text: step.guidePrompt,
          topic: step.topic,
          timestamp: stamp,
        });
        await stepPause(140);
        if (!mountedRef.current || autofillTokenRef.current !== token) return;
      }

      appendGuideMessage({
        id: `usr-auto-${step.id}-${Date.now()}`,
        sender: 'user',
        text: step.userReply,
        topic: step.topic,
        timestamp: stamp,
      });

      setThinking(true);
      await stepPause(240);
      if (!mountedRef.current || autofillTokenRef.current !== token) return;
      setThinking(false);

      addCoveredTopic(step.topic);
      upsertInsight({
        id: `ins-auto-${step.id}`,
        ...step.insight,
      });
      incrementGuideExchange();

      appendGuideMessage({
        id: `guide-auto-r-${step.id}-${Date.now()}`,
        sender: 'guide',
        text: step.guideReflection,
        topic: step.topic,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });

      if (step.stance) {
        await stepPause(180);
        if (!mountedRef.current || autofillTokenRef.current !== token) return;

        appendGuideMessage({
          id: `stance-auto-${step.stance.statementId}-${Date.now()}`,
          sender: 'stance',
          text: step.stance.statement,
          topic: step.topic,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          stanceCard: {
            statementId: step.stance.statementId,
            statement: step.stance.statement,
            answered: true,
          },
        });
        upsertStance({
          ...step.stance,
          visibility: 'matching_only',
        });
      }

      const nextTopicId =
        GUIDE_AUTOFILL_SEQUENCE[i + 1]?.topic ?? 'semester_goal';
      setCurrentTopic(nextTopicId);
      await stepPause(170);
    }

    if (mountedRef.current && autofillTokenRef.current === token) {
      setAutofilling(false);
      setThinking(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runTurn(draft);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      runTurn(draft);
    }
  };

  const evidenceCountTotal = insights.length + stances.length;

  return (
    <section
      aria-labelledby="act2-guide-heading"
      className="grid gap-6 lg:grid-cols-[1.22fr_0.92fr] lg:items-start"
    >
      {/* LEFT: Guide Chat + Inline Stance Cards */}
      <div className="rounded-3xl border border-[rgba(243,238,230,0.14)] bg-[rgba(14,19,29,0.9)] p-5 sm:p-6 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.75)] flex flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(243,238,230,0.1)] pb-4">
          <div className="flex items-center gap-3.5">
            <GuideOrb thinking={thinking} reducedMotion={reducedMotion} />
            <div>
              <p className="font-tech text-[0.68rem] uppercase tracking-[0.16em] text-[#34D1BF]">
                Act 2 · The Guide{' '}
                {guideSource === 'api'
                  ? '(Live Endpoint)'
                  : guideSource === 'fallback'
                    ? '(Offline Script)'
                    : ''}
              </p>
              <h1 id="act2-guide-heading" className="font-editorial text-2xl sm:text-3xl text-[#F3EEE6]">
                Beyond the rough sketch
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {judgeMode && !crisisTriggered && (
              <button
                type="button"
                onClick={() => void handleAutofillSampleConversation()}
                className={`min-h-[38px] rounded-full border px-3.5 py-1 font-tech text-[0.65rem] uppercase tracking-[0.1em] transition-colors ${
                  autofilling
                    ? 'border-[#FF8552] bg-[rgba(235,107,58,0.18)] text-[#FFAD87]'
                    : 'border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.1)] text-[#6BE5D7] hover:bg-[rgba(52,209,191,0.2)]'
                }`}
              >
                {autofilling ? 'Stop sample stream' : 'Autofill a sample conversation'}
              </button>
            )}

            <button
              type="button"
              onClick={onBackToAct1}
              className="min-h-[38px] rounded-full border border-[rgba(243,238,230,0.18)] px-3.5 py-1 text-xs text-[#C5CDD8] hover:text-[#F3EEE6]"
            >
              ← Act 1 sketch
            </button>
          </div>
        </header>

        {/* Mobile/tablet evidence trigger cleanly inline above thread (zero overlap over cards) */}
        <div className="lg:hidden mt-3 flex items-center justify-between gap-2 rounded-2xl border border-[rgba(234,180,122,0.28)] bg-[rgba(7,9,15,0.68)] px-3.5 py-2.5">
          <span className="text-xs text-[#C5CDD8]">
            {evidenceCountTotal} note{evidenceCountTotal === 1 ? '' : 's'} & stances captured
          </span>
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="min-h-[34px] inline-flex items-center gap-2 rounded-full border border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.12)] px-3.5 py-1 text-xs font-medium text-[#6BE5D7] hover:bg-[rgba(52,209,191,0.2)]"
          >
            <span className="h-2 w-2 rounded-full bg-[#34D1BF]" aria-hidden="true" />
            <span>What I’m understanding ({evidenceCountTotal})</span>
          </button>
        </div>

        <div aria-live="polite" className="mt-4 space-y-4 max-h-[360px] sm:max-h-[410px] overflow-y-auto pr-1.5">
          {messages.map((m) => {
            if (m.sender === 'stance' && m.stanceCard) {
              const existing = stances.find(
                (s) => s.statementId === m.stanceCard!.statementId
              );
              return (
                <InlineStanceCard
                  key={m.id}
                  stance={{
                    statementId: m.stanceCard.statementId,
                    statement: m.stanceCard.statement,
                  }}
                  existingAnswer={existing}
                  disabled={thinking || autofilling || crisisTriggered}
                  reducedMotion={reducedMotion}
                  onSaveStance={(pos, reason) =>
                    handleSaveInlineStance(
                      m.stanceCard!.statementId,
                      m.stanceCard!.statement,
                      pos,
                      reason
                    )
                  }
                />
              );
            }

            const isGuide = m.sender === 'guide';
            return (
              <motion.div
                key={m.id}
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
                className={`flex ${isGuide ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    isGuide
                      ? 'border border-[rgba(52,209,191,0.22)] bg-[rgba(7,9,15,0.75)] text-[#F3EEE6]'
                      : 'border border-[rgba(235,107,58,0.34)] bg-[rgba(235,107,58,0.12)] text-[#F3EEE6]'
                  }`}
                >
                  <p className="font-tech mb-1 text-[0.6rem] uppercase tracking-[0.12em] text-[#7C8798]">
                    {isGuide ? 'The Guide' : 'You'} · {m.timestamp}
                  </p>
                  <p className="whitespace-pre-wrap">{m.text}</p>
                </div>
              </motion.div>
            );
          })}

          {thinking && (
            <div className="flex justify-start" role="status" aria-label="The Guide is reflecting">
              <div className="inline-flex items-center gap-1.5 rounded-2xl border border-[rgba(52,209,191,0.22)] bg-[rgba(7,9,15,0.75)] px-4 py-3">
                {[0, 1, 2].map((dot) => (
                  <motion.span
                    key={dot}
                    animate={
                      reducedMotion ? undefined : { y: [0, -4, 0], opacity: [0.45, 1, 0.45] }
                    }
                    transition={{
                      duration: 0.9,
                      repeat: Infinity,
                      delay: dot * 0.18,
                      ease: 'easeInOut',
                    }}
                    className="h-2 w-2 rounded-full bg-[#34D1BF]"
                  />
                ))}
              </div>
            </div>
          )}

          <div ref={threadEndRef} />
        </div>

        {crisisTriggered ? (
          <div
            role="status"
            className="mt-5 rounded-2xl border border-[rgba(234,180,122,0.45)] bg-[rgba(234,180,122,0.1)] p-5"
          >
            <p className="font-tech text-[0.68rem] uppercase tracking-[0.14em] text-[#EAB47A]">
              Support Comes First · Assessment Paused
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#F3EEE6]">
              We stopped collecting reflections and stored nothing from what you shared. Please
              reach out to a friend, campus counselor, or call/text{' '}
              <strong className="font-semibold">988</strong> (or local emergency support).
            </p>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => {
                  clearAssessmentDirty();
                  setGuideCrisisTriggered(false);
                  onBackToAct1();
                }}
                className="min-h-[42px] rounded-full border border-[rgba(243,238,230,0.24)] px-4 py-1.5 text-xs text-[#E3E7EE] hover:text-[#F3EEE6]"
              >
                Leave conversation safely
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 border-t border-[rgba(243,238,230,0.1)] pt-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor={textareaId} className="text-xs italic text-[#A8B1BE]">
                Take your time — specific stories from real weeks help far more than abstractions.
              </label>
              {draft.length >= 900 && (
                <span className="font-tech text-[0.66rem] text-[#7C8798]">
                  {draft.length} / 1500
                </span>
              )}
            </div>

            <textarea
              ref={textareaRef}
              id={textareaId}
              rows={3}
              maxLength={1500}
              disabled={thinking || autofilling}
              value={draft}
              onChange={(e) => handleDraftChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Write naturally here (Shift+Enter for new line, Enter to send)…"
              className="w-full min-h-[84px] resize-y rounded-2xl border border-[rgba(243,238,230,0.2)] bg-[rgba(7,9,15,0.78)] p-3.5 text-sm leading-relaxed text-[#F3EEE6] placeholder:text-[#7C8798] disabled:opacity-60"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={thinking || autofilling}
                  onClick={() => runTurn('', 'skip')}
                  className="min-h-[36px] rounded-full border border-[rgba(243,238,230,0.16)] px-3 py-1 text-xs text-[#A8B1BE] hover:border-[#F3EEE6] hover:text-[#F3EEE6]"
                >
                  Skip this one
                </button>
                <button
                  type="button"
                  disabled={thinking || autofilling}
                  onClick={() => runTurn('', 'rather_not_say')}
                  className="min-h-[36px] rounded-full border border-[rgba(243,238,230,0.16)] px-3 py-1 text-xs text-[#A8B1BE] hover:border-[#EAB47A] hover:text-[#EAB47A]"
                >
                  I’d rather not say
                </button>
                <button
                  type="button"
                  disabled={thinking || autofilling}
                  onClick={() => runTurn('', 'switch_topic')}
                  className="min-h-[36px] rounded-full border border-[rgba(243,238,230,0.16)] px-3 py-1 text-xs text-[#A8B1BE] hover:border-[#34D1BF] hover:text-[#34D1BF]"
                >
                  Ask me something different
                </button>
              </div>

              <button
                type="submit"
                disabled={thinking || autofilling || draft.trim().length === 0}
                className="min-h-[42px] rounded-full bg-[#F3EEE6] px-5 py-2 text-xs font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552] disabled:opacity-45"
              >
                Send reply
              </button>
            </div>

            {exchangeCount >= 5 && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(52,209,191,0.34)] bg-[rgba(52,209,191,0.08)] px-4 py-3">
                <p className="text-xs text-[#E3E7EE]">
                  We’ve covered enough depth to review — keep talking as long as you like, or wrap
                  up.
                </p>
                <button
                  type="button"
                  onClick={onProceedToAct3}
                  className="min-h-[40px] shrink-0 rounded-full bg-[#34D1BF] px-4 py-1.5 text-xs font-semibold text-[#07090F] hover:bg-[#6BE5D7]"
                >
                  I think I’ve got a picture. Wrap up? →
                </button>
              </div>
            )}
          </form>
        )}
      </div>

      {/* DESKTOP RIGHT PANEL: Live Evidence Panel + 7-Star Constellation */}
      <aside
        aria-label="What I'm understanding"
        className="hidden lg:block sticky top-20 rounded-3xl border border-[rgba(243,238,230,0.12)] bg-[rgba(14,19,29,0.82)] p-6 max-h-[calc(100vh-7rem)] overflow-y-auto"
      >
        <Act2EvidencePanel
          insights={insights}
          stances={stances}
          coveredThemes={coveredThemes}
          activeTheme={activeTheme}
          reducedMotion={reducedMotion}
          onEditInsight={(id, next) =>
            updateInsight(id, { interpretation: next, userConfirmed: true, edited: true })
          }
          onRemoveInsight={(id) => removeInsight(id)}
          onFlagNotRight={handleFlagNotRight}
          onEditStanceReasoning={(statementId, nextReasoning) => {
            const existing = stances.find((s) => s.statementId === statementId);
            if (existing) upsertStance({ ...existing, reasoning: nextReasoning });
          }}
          onRemoveStance={(statementId) => removeStance(statementId)}
        />
      </aside>

      {/* MOBILE / TABLET EVIDENCE BOTTOM SHEET */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {mobileSheetOpen && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="What I'm understanding panel"
                className="lg:hidden fixed inset-0 z-[75] flex flex-col justify-end"
              >
                <div
                  onClick={() => setMobileSheetOpen(false)}
                  className="absolute inset-0 bg-[rgba(5,7,12,0.75)] backdrop-blur-sm"
                />
                <motion.div
                  initial={reducedMotion ? false : { y: '100%' }}
                  animate={{ y: 0 }}
                  exit={reducedMotion ? undefined : { y: '100%' }}
                  transition={{ duration: reducedMotion ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className="relative max-h-[82vh] overflow-y-auto rounded-t-3xl border-t border-[rgba(243,238,230,0.2)] bg-[#0E131D] p-5 pb-10"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-tech text-[0.66rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
                      Evidence &amp; Stances
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileSheetOpen(false)}
                      className="min-h-[38px] rounded-full border border-[rgba(243,238,230,0.22)] px-4 py-1 text-xs text-[#F3EEE6]"
                    >
                      Close
                    </button>
                  </div>
                  <Act2EvidencePanel
                    insights={insights}
                    stances={stances}
                    coveredThemes={coveredThemes}
                    activeTheme={activeTheme}
                    reducedMotion={reducedMotion}
                    onEditInsight={(id, next) =>
                      updateInsight(id, { interpretation: next, userConfirmed: true, edited: true })
                    }
                    onRemoveInsight={(id) => removeInsight(id)}
                    onFlagNotRight={handleFlagNotRight}
                    onEditStanceReasoning={(statementId, nextReasoning) => {
                      const existing = stances.find((s) => s.statementId === statementId);
                      if (existing) upsertStance({ ...existing, reasoning: nextReasoning });
                    }}
                    onRemoveStance={(statementId) => removeStance(statementId)}
                  />
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};
