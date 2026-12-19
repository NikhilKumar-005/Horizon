import {
  CRISIS_SUPPORT_REPLY,
  GUIDE_STANCE_BANK,
  GUIDE_TOPIC_FLOW,
  detectCrisisSignal,
  pickOpeningGuidePrompt,
  type GuidePromptNode,
  type GuideStancePrompt,
  type GuideTopicId,
} from '../data/guideScriptData';
import {
  buildNeutralReflection,
  detectMbtiMismatch,
  extractInsightFromTurn,
} from './guideReflections';
import type { MbtiAssessmentProfile, MbtiDimension, StudentInsight } from '../types/horizon';

export {
  CRISIS_SUPPORT_REPLY,
  GUIDE_STANCE_BANK,
  GUIDE_TOPIC_FLOW,
  detectCrisisSignal,
  pickOpeningGuidePrompt,
  type GuidePromptNode,
  type GuideStancePrompt,
  type GuideTopicId,
};

export interface StepGuideInput {
  userText: string;
  actionChip?: 'skip' | 'rather_not_say' | 'switch_topic';
  currentTopic: GuideTopicId;
  coveredTopics: string[];
  usedDeepFollowUpTopics: string[];
  exchangeCount: number;
  mbtiResult: MbtiAssessmentProfile | null;
  crossCheckedDims: MbtiDimension[];
  resolvingCrossCheckDim: MbtiDimension | null;
  emittedStanceIds?: string[];
}

export interface StepGuideOutput {
  guideReply: string;
  reflectionOnly?: string;
  nextTopic: GuideTopicId;
  markTopicCovered?: GuideTopicId;
  markDeepUsed?: GuideTopicId;
  extractedInsight: StudentInsight | null;
  emitStanceCard?: GuideStancePrompt | null;
  crossCheckTriggeredDim?: MbtiDimension | null;
  resolvedCrossCheckDim?: MbtiDimension | null;
  crisisTriggered: boolean;
}

function pickNextUncoveredTopic(
  current: GuideTopicId,
  covered: string[],
  avoidSame = false
): GuideTopicId {
  const uncovered = GUIDE_TOPIC_FLOW.filter(
    (node) => !covered.includes(node.topic) && (!avoidSame || node.topic !== current)
  );
  if (uncovered.length > 0) return uncovered[0].topic;
  // All topics covered once: rotate smoothly through nodes excluding immediate repeat
  const idx = GUIDE_TOPIC_FLOW.findIndex((n) => n.topic === current);
  return GUIDE_TOPIC_FLOW[(idx + 1) % GUIDE_TOPIC_FLOW.length].topic;
}

export function pickNextStanceForTurn(
  exchangeCount: number,
  emittedStanceIds: string[],
  crossCheckActive: boolean
): GuideStancePrompt | null {
  if (crossCheckActive) return null;
  if (emittedStanceIds.length >= GUIDE_STANCE_BANK.length) return null;
  // Interleave cleanly starting after turn 0/1 and every substantive turn until ~5 stances surface
  const remaining = GUIDE_STANCE_BANK.filter((s) => !emittedStanceIds.includes(s.statementId));
  if (remaining.length === 0) return null;
  if (exchangeCount >= emittedStanceIds.length && emittedStanceIds.length < 5) {
    return remaining[0];
  }
  return null;
}

export function stanceAcknowledgmentReply(
  position: 'agree' | 'disagree' | 'mixed',
  reasoning: string,
  nextTopic: GuideTopicId
): string {
  const nextNode = GUIDE_TOPIC_FLOW.find((n) => n.topic === nextTopic) ?? GUIDE_TOPIC_FLOW[0];
  const lower = reasoning.toLowerCase();
  const nuanceNote =
    position === 'mixed'
      ? 'Notice you refused a flat yes or no — the condition behind your answer tells us much more.'
      : /(unless|depend|context|balance|but|though)/i.test(lower)
        ? 'Your reasoning adds real texture past a simple vote.'
        : 'Holding why you feel that way makes disagreements far easier to understand cleanly.';

  return `${nuanceNote} Coming back to our thread: ${nextNode.openingPrompt}`;
}

export function stepScriptedGuide(input: StepGuideInput): StepGuideOutput {
  const {
    userText,
    actionChip,
    currentTopic,
    coveredTopics,
    usedDeepFollowUpTopics,
    exchangeCount,
    mbtiResult,
    crossCheckedDims,
    resolvingCrossCheckDim,
    emittedStanceIds = [],
  } = input;

  // 1. Handle chip shortcuts gracefully without pushing or diagnosing
  if (actionChip === 'rather_not_say') {
    const nextTopic = pickNextUncoveredTopic(currentTopic, [...coveredTopics, currentTopic], true);
    const nextNode = GUIDE_TOPIC_FLOW.find((n) => n.topic === nextTopic)!;
    return {
      guideReply: `Understood completely — we can leave that private. Shifting gears gently: ${nextNode.openingPrompt}`,
      nextTopic,
      markTopicCovered: currentTopic,
      extractedInsight: null,
      crisisTriggered: false,
    };
  }

  if (actionChip === 'skip' || actionChip === 'switch_topic') {
    const nextTopic = pickNextUncoveredTopic(currentTopic, coveredTopics, true);
    const nextNode = GUIDE_TOPIC_FLOW.find((n) => n.topic === nextTopic)!;
    const prefix =
      actionChip === 'skip'
        ? 'No problem — let’s skip past that one.'
        : 'Sure, let’s try a different angle.';
    return {
      guideReply: `${prefix} ${nextNode.openingPrompt}`,
      nextTopic,
      extractedInsight: null,
      crisisTriggered: false,
    };
  }

  // 2. CRISIS SAFETY FIRST — drop assessment immediately, store ZERO traits
  if (detectCrisisSignal(userText)) {
    return {
      guideReply: CRISIS_SUPPORT_REPLY,
      nextTopic: currentTopic,
      extractedInsight: null,
      crisisTriggered: true,
    };
  }

  // 3. If replying to an active MBTI cross-check question, confirm user voice wins!
  if (resolvingCrossCheckDim) {
    const insight = extractInsightFromTurn(currentTopic, userText, {
      userConfirmed: true,
      themeOverride: resolvingCrossCheckDim === 'EI' ? 'Communication' : resolvingCrossCheckDim === 'JP' ? 'Under stress' : 'Values',
      customInterpretation: `User-confirmed day-to-day reality (${resolvingCrossCheckDim} reflection overrides checklist guess)`,
    });

    const nextTopic = pickNextUncoveredTopic(currentTopic, coveredTopics, false);
    const nextNode = GUIDE_TOPIC_FLOW.find((n) => n.topic === nextTopic)!;

    return {
      guideReply: `Got it — your lived reality wins over the checklist every time. ${nextNode.openingPrompt}`,
      nextTopic,
      extractedInsight: insight,
      resolvedCrossCheckDim: resolvingCrossCheckDim,
      crisisTriggered: false,
    };
  }

  // 4. Normal substantive reply: reflect back in 1 human sentence + extract grounded insight
  const insight = extractInsightFromTurn(currentTopic, userText);
  const reflection = buildNeutralReflection(currentTopic, userText);
  const updatedCovered = coveredTopics.includes(currentTopic)
    ? coveredTopics
    : [...coveredTopics, currentTopic];

  // Check whether to raise a gentle Act 1 cross-check question
  const mismatch = detectMbtiMismatch(userText, mbtiResult, crossCheckedDims);
  if (mismatch) {
    return {
      guideReply: `${reflection} ${mismatch.question}`,
      nextTopic: currentTopic,
      markTopicCovered: currentTopic,
      extractedInsight: insight,
      crossCheckTriggeredDim: mismatch.dimension,
      crisisTriggered: false,
    };
  }

  // Deepen on the current topic once if response had real energy (>= 95 chars) and not deepened yet
  const currentNode = GUIDE_TOPIC_FLOW.find((n) => n.topic === currentTopic)!;
  if (
    userText.trim().length >= 95 &&
    !usedDeepFollowUpTopics.includes(currentTopic) &&
    exchangeCount < 8
  ) {
    return {
      guideReply: `${reflection} ${currentNode.deepeningPrompt}`,
      nextTopic: currentTopic,
      markTopicCovered: currentTopic,
      markDeepUsed: currentTopic,
      extractedInsight: insight,
      crisisTriggered: false,
    };
  }

  const nextTopic = pickNextUncoveredTopic(currentTopic, updatedCovered, true);
  const nextNode = GUIDE_TOPIC_FLOW.find((n) => n.topic === nextTopic)!;
  const emitStanceCard = pickNextStanceForTurn(exchangeCount, emittedStanceIds, false);

  return {
    guideReply: `${reflection} ${nextNode.openingPrompt}`,
    reflectionOnly: reflection,
    nextTopic,
    markTopicCovered: currentTopic,
    extractedInsight: insight,
    emitStanceCard,
    crisisTriggered: false,
  };
}
