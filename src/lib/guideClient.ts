import {
  GUIDE_TOPIC_FLOW,
  detectCrisisSignal,
  pickNextStanceForTurn,
  stepScriptedGuide,
  type GuideStancePrompt,
  type GuideTopicId,
  type StepGuideInput,
} from '@/engine/guideFallback';
import type {
  MbtiDimension,
  StudentInsight,
} from '@/types/horizon';

export const GUIDE_TIMEOUT_MS = 4000;

export interface GuideConversationEntry {
  sender: 'guide' | 'user' | 'stance';
  text: string;
  topic?: string;
}

export interface GuideClientInput extends StepGuideInput {
  conversation: GuideConversationEntry[];
}

export interface GuideClientTurnResult {
  source: 'api' | 'fallback' | 'safety';
  guideReply: string;
  reflectionOnly?: string;
  nextTopic: GuideTopicId;
  markTopicCovered?: GuideTopicId;
  markDeepUsed?: GuideTopicId;
  extractedInsights: StudentInsight[];
  emitStanceCard?: GuideStancePrompt | null;
  crossCheckTriggeredDim?: MbtiDimension | null;
  resolvedCrossCheckDim?: MbtiDimension | null;
  crisisTriggered: boolean;
}

interface RawApiGuideResponse {
  fallback?: boolean;
  crisisTriggered?: boolean;
  reply?: string;
  nextTopic?: GuideTopicId;
  extractedInsights?: StudentInsight[];
  crossCheckTriggeredDim?: MbtiDimension | null;
  resolvedCrossCheckDim?: MbtiDimension | null;
}

function wrapFallback(input: StepGuideInput, forceSource?: 'safety' | 'fallback'): GuideClientTurnResult {
  const res = stepScriptedGuide(input);
  return {
    source: res.crisisTriggered ? 'safety' : (forceSource ?? 'fallback'),
    guideReply: res.guideReply,
    reflectionOnly: res.reflectionOnly,
    nextTopic: res.nextTopic,
    markTopicCovered: res.markTopicCovered,
    markDeepUsed: res.markDeepUsed,
    extractedInsights: res.extractedInsight ? [res.extractedInsight] : [],
    emitStanceCard: res.emitStanceCard,
    crossCheckTriggeredDim: res.crossCheckTriggeredDim,
    resolvedCrossCheckDim: res.resolvedCrossCheckDim,
    crisisTriggered: res.crisisTriggered,
  };
}

function extractFirstSentence(text: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  const match = cleaned.match(/^.+?[.!?](?=\s|$)/);
  return match ? match[0].trim() : cleaned;
}

/**
 * Calls POST /api/guide with a strict 4-second abort timeout.
 * Seamlessly falls back to the scripted branching Guide if:
 * - actionChip was pressed (skip/rather_not_say/switch_topic)
 * - local crisis safety triggers immediately
 * - there is no configured server API key (`{ fallback: true }`)
 * - the endpoint fails, returns invalid payload, or exceeds 4000ms
 */
export async function requestGuideTurnWithFallback(
  input: GuideClientInput,
  options?: {
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
  }
): Promise<GuideClientTurnResult> {
  // Chip actions & crisis detection resolve immediately without waiting for network
  if (input.actionChip || detectCrisisSignal(input.userText)) {
    return wrapFallback(input);
  }

  const fetchImpl = options?.fetchImpl ?? fetch;
  const timeoutMs = options?.timeoutMs ?? GUIDE_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const uncoveredTopics = GUIDE_TOPIC_FLOW.map((n) => n.topic).filter(
    (t) => !input.coveredTopics.includes(t) && t !== input.currentTopic
  );

  try {
    const res = await fetchImpl('/api/guide', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        conversation: input.conversation,
        latestUserText: input.userText,
        mbtiResult: input.mbtiResult,
        uncoveredTopics,
        currentTopic: input.currentTopic,
        crossCheckedDims: input.crossCheckedDims,
        resolvingCrossCheckDim: input.resolvingCrossCheckDim,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      return wrapFallback(input);
    }

    const payload = (await res.json()) as RawApiGuideResponse;
    if (!payload || payload.fallback === true) {
      return wrapFallback(input);
    }

    if (payload.crisisTriggered) {
      return {
        source: 'safety',
        guideReply: payload.reply ?? wrapFallback(input, 'safety').guideReply,
        nextTopic: input.currentTopic,
        extractedInsights: [],
        crisisTriggered: true,
      };
    }

    const reply = typeof payload.reply === 'string' ? payload.reply.trim() : '';
    if (!reply) {
      return wrapFallback(input);
    }

    const validTopicIds = new Set(GUIDE_TOPIC_FLOW.map((n) => n.topic));
    const nextTopic =
      payload.nextTopic && validTopicIds.has(payload.nextTopic)
        ? payload.nextTopic
        : (uncoveredTopics[0] ?? input.currentTopic);

    const extractedInsights: StudentInsight[] = Array.isArray(payload.extractedInsights)
      ? payload.extractedInsights
          .filter(
            (ins): ins is StudentInsight =>
              Boolean(ins) &&
              typeof ins.theme === 'string' &&
              typeof ins.interpretation === 'string' &&
              typeof ins.quote === 'string' &&
              ins.quote.trim().length >= 6
          )
          .map((ins) => ({
            ...ins,
            visibility: 'matching_only' as const,
          }))
      : [];

    const crossCheckTriggeredDim = payload.crossCheckTriggeredDim ?? null;
    const resolvedCrossCheckDim = payload.resolvedCrossCheckDim ?? null;

    const emitStanceCard = pickNextStanceForTurn(
      input.exchangeCount,
      input.emittedStanceIds ?? [],
      Boolean(crossCheckTriggeredDim || input.resolvingCrossCheckDim)
    );

    return {
      source: 'api',
      guideReply: reply,
      reflectionOnly: emitStanceCard ? extractFirstSentence(reply) : undefined,
      nextTopic,
      markTopicCovered: input.currentTopic,
      extractedInsights,
      emitStanceCard,
      crossCheckTriggeredDim,
      resolvedCrossCheckDim,
      crisisTriggered: false,
    };
  } catch {
    return wrapFallback(input);
  } finally {
    clearTimeout(timer);
  }
}
