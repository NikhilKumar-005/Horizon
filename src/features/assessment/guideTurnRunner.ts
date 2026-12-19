import type { GuideTopicId } from '@/engine/guideFallback';
import type { CrossCheckPrompt, GuideMessage } from '@/lib/demoStore';
import { requestGuideTurnWithFallback } from '@/lib/guideClient';
import type { MbtiAssessmentProfile, MbtiDimension, StudentInsight } from '@/types/horizon';

interface ExecuteGuideTurnArgs {
  userText: string;
  actionChip?: 'skip' | 'rather_not_say' | 'switch_topic';
  currentTopic: GuideTopicId;
  messages: GuideMessage[];
  coveredTopics: string[];
  usedDeepTopics: string[];
  exchangeCount: number;
  mbtiResult: MbtiAssessmentProfile | null;
  crossCheckedDims: MbtiDimension[];
  pendingCrossCheck: CrossCheckPrompt | null;
  emittedStanceIds: string[];
  reducedMotion: boolean;
  isMounted: () => boolean;
  onResetDraft: () => void;
  setThinking: (thinking: boolean) => void;
  setGuideSource: (src: 'initial' | 'api' | 'fallback' | 'safety') => void;
  setGuideCrisisTriggered: (flagged: boolean) => void;
  appendGuideMessage: (msg: GuideMessage) => void;
  addCoveredTopic: (topic: string) => void;
  setUsedDeepTopics: React.Dispatch<React.SetStateAction<string[]>>;
  upsertInsight: (ins: StudentInsight) => void;
  setCrossCheckedDims: React.Dispatch<React.SetStateAction<MbtiDimension[]>>;
  setPendingCrossCheck: (crossCheck: CrossCheckPrompt | null) => void;
  incrementGuideExchange: () => void;
  setCurrentTopic: (topic: GuideTopicId) => void;
}

const CHIP_DISPLAY = {
  skip: 'Skip this one',
  rather_not_say: 'I’d rather not say',
  switch_topic: 'Ask me something different',
} as const;

export async function executeGuideTurn({
  userText,
  actionChip,
  currentTopic,
  messages,
  coveredTopics,
  usedDeepTopics,
  exchangeCount,
  mbtiResult,
  crossCheckedDims,
  pendingCrossCheck,
  emittedStanceIds,
  reducedMotion,
  isMounted,
  onResetDraft,
  setThinking,
  setGuideSource,
  setGuideCrisisTriggered,
  appendGuideMessage,
  addCoveredTopic,
  setUsedDeepTopics,
  upsertInsight,
  setCrossCheckedDims,
  setPendingCrossCheck,
  incrementGuideExchange,
  setCurrentTopic,
}: ExecuteGuideTurnArgs): Promise<void> {
  const cleanText = userText.trim();
  if (!actionChip && !cleanText) return;

  const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const outgoingText = actionChip ? CHIP_DISPLAY[actionChip] : cleanText;

  appendGuideMessage({
    id: `usr-${Date.now()}`,
    sender: 'user',
    text: outgoingText,
    topic: currentTopic,
    timestamp: nowLabel,
  });

  if (!actionChip) onResetDraft();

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

  if (!isMounted()) return;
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
  if (result.resolvedCrossCheckDim) setPendingCrossCheck(null);
  if (!actionChip) incrementGuideExchange();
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
}
