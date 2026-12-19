import { useEffect, useId, useRef, useState } from 'react';
import {
  GUIDE_TOPIC_FLOW,
  pickOpeningGuidePrompt,
  stanceAcknowledgmentReply,
  type GuideTopicId,
} from '@/engine/guideFallback';
import type { InsightTheme, MbtiDimension, StancePosition, StudentInsight } from '@/types/horizon';
import { requestConfirm } from '@/lib/confirmStore';
import {
  BackendWakingUpError,
  fetchAnalyzeSignalsWithFallback,
  getApiBaseUrl,
} from '@/lib/horizonApiClient';
import { findStudentById } from '@/data/demoStudents';
import { useGuideStoreBindings } from '@/features/assessment/useGuideSessionBindings';
import { streamGuideAutofillSequence } from '@/features/assessment/guideAutofillStream';
import { executeGuideTurn } from '@/features/assessment/guideTurnRunner';

export function useAct2GuideController(
  reducedMotion: boolean,
  onExchangeProgress?: (exchangeCount: number) => void
) {
  const s = useGuideStoreBindings();
  const [currentTopic, setCurrentTopic] = useState<GuideTopicId>('values');
  const [usedDeepTopics, setUsedDeepTopics] = useState<string[]>([]);
  const [crossCheckedDims, setCrossCheckedDims] = useState<MbtiDimension[]>([]);
  const [draft, setDraft] = useState('');
  const [thinking, setThinking] = useState(false);
  const [autofilling, setAutofilling] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [guideSource, setGuideSource] = useState<'initial' | 'api' | 'fallback' | 'safety'>('initial');
  const [guideWakingNotice, setGuideWakingNotice] = useState(false);
  const [lastLiveText, setLastLiveText] = useState('');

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

  const { appendGuideMessage, mbtiResult, messages } = s;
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
    onExchangeProgress?.(s.exchangeCount);
  }, [s.exchangeCount, onExchangeProgress]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [s.messages.length, thinking, reducedMotion]);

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

  const emittedStanceIds = s.messages
    .filter((m) => m.stanceCard?.statementId)
    .map((m) => m.stanceCard!.statementId);

  const coveredThemes: InsightTheme[] = GUIDE_TOPIC_FLOW.filter((n) =>
    s.coveredTopics.includes(n.topic)
  ).map((n) => n.theme);

  const activeTheme = GUIDE_TOPIC_FLOW.find((n) => n.topic === currentTopic)?.theme;

  const syncLiveGuideSignals = async (text: string) => {
    if (!getApiBaseUrl() || text.trim().length < 6) return;
    const baseProfile = findStudentById('sam');
    if (!baseProfile) return;
    setLastLiveText(text);
    try {
      const { analysis } = await fetchAnalyzeSignalsWithFallback(
        {
          ...baseProfile,
          id: 'custom',
          insights: s.insights,
          stances: s.stances,
        },
        text
      );
      if (!mountedRef.current) return;
      setGuideWakingNotice(false);
      if (analysis.signals.length > 0 && s.insights.length > 0) {
        const latestSig = analysis.signals[analysis.signals.length - 1];
        const latestIns = s.insights[s.insights.length - 1];
        if (latestIns && !latestIns.ruleId) {
          s.updateInsight(latestIns.id, {
            ruleId: latestSig.ruleId,
            signalDimension: latestSig.dimension,
          });
          s.recordRuleFeedback(latestSig.ruleId, latestSig.dimension, true);
        }
      }
    } catch (err) {
      if (!mountedRef.current) return;
      if (err instanceof BackendWakingUpError) {
        setGuideWakingNotice(true);
      }
    }
  };

  const runTurn = async (
    userText: string,
    actionChip?: 'skip' | 'rather_not_say' | 'switch_topic'
  ) => {
    if (thinking || autofilling || s.crisisTriggered) return;
    await executeGuideTurn({
      userText,
      actionChip,
      currentTopic,
      messages: s.messages,
      coveredTopics: s.coveredTopics,
      usedDeepTopics,
      exchangeCount: s.exchangeCount,
      mbtiResult: s.mbtiResult,
      crossCheckedDims,
      pendingCrossCheck: s.pendingCrossCheck,
      emittedStanceIds,
      reducedMotion,
      isMounted: () => mountedRef.current,
      onResetDraft: () => {
        setDraft('');
        if (textareaRef.current) textareaRef.current.style.height = '84px';
      },
      setThinking,
      setGuideSource,
      setGuideCrisisTriggered: s.setGuideCrisisTriggered,
      appendGuideMessage: s.appendGuideMessage,
      addCoveredTopic: s.addCoveredTopic,
      setUsedDeepTopics,
      upsertInsight: s.upsertInsight,
      setCrossCheckedDims,
      setPendingCrossCheck: s.setPendingCrossCheck,
      incrementGuideExchange: s.incrementGuideExchange,
      setCurrentTopic,
    });
    if (!actionChip && userText.trim()) {
      void syncLiveGuideSignals(userText);
    }
  };

  const handleSaveInlineStance = (
    statementId: string,
    statement: string,
    position: StancePosition,
    reasoning: string
  ) => {
    s.upsertStance({
      statementId,
      statement,
      position,
      reasoning,
      visibility: 'matching_only',
    });
    s.markStanceMessageAnswered(statementId);
    s.incrementGuideExchange();
    const ack = stanceAcknowledgmentReply(position, reasoning, currentTopic);
    s.appendGuideMessage({
      id: `guide-ack-${Date.now()}`,
      sender: 'guide',
      text: ack,
      topic: currentTopic,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  };

  const handleFlagNotRight = (ins: StudentInsight) => {
    setMobileSheetOpen(false);
    s.recordRuleFeedback(ins.ruleId ?? `insight:${ins.theme.toLowerCase()}`, ins.signalDimension ?? ins.theme, false);
    s.appendGuideMessage({
      id: `guide-clarify-${Date.now()}`,
      sender: 'guide',
      text: `Thanks for catching that — when I wrote “${ins.interpretation}”, I missed the nuance. How would you put what you meant in your own words?`,
      topic: currentTopic,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    window.requestAnimationFrame(() => textareaRef.current?.focus());
  };

  const handleAutofillSampleConversation = async () => {
    if (autofilling) {
      autofillTokenRef.current += 1;
      setAutofilling(false);
      setThinking(false);
      return;
    }

    if (s.insights.length > 0 || s.stances.length > 0 || s.exchangeCount > 0) {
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
    s.clearGuideSession();
    setUsedDeepTopics([]);
    setCrossCheckedDims([]);
    s.setPendingCrossCheck(null);
    setGuideSource('fallback');
    setAutofilling(true);

    const completed = await streamGuideAutofillSequence({
      token,
      reducedMotion,
      mbtiResult: s.mbtiResult,
      isStale: () => !mountedRef.current || autofillTokenRef.current !== token,
      setThinking,
      setCurrentTopic,
      appendGuideMessage: s.appendGuideMessage,
      addCoveredTopic: s.addCoveredTopic,
      upsertInsight: s.upsertInsight,
      upsertStance: s.upsertStance,
      incrementGuideExchange: s.incrementGuideExchange,
    });

    if (completed) {
      setAutofilling(false);
      setThinking(false);
    }
  };

  return {
    s,
    draft,
    thinking,
    autofilling,
    mobileSheetOpen,
    setMobileSheetOpen,
    guideSource,
    guideWakingNotice,
    retryLiveSignals: () => void syncLiveGuideSignals(lastLiveText),
    textareaRef,
    threadEndRef,
    textareaId,
    coveredThemes,
    activeTheme,
    handleDraftChange,
    runTurn,
    handleSaveInlineStance,
    handleFlagNotRight,
    handleAutofillSampleConversation,
  };
}
