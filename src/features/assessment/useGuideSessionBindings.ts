import { useDemoStore } from '@/lib/demoStore';

export function useGuideStoreBindings() {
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
  const recordRuleFeedback = useDemoStore((s) => s.recordRuleFeedback);

  return {
    mbtiResult,
    messages,
    coveredTopics,
    insights,
    stances,
    exchangeCount,
    crisisTriggered,
    pendingCrossCheck,
    appendGuideMessage,
    addCoveredTopic,
    upsertInsight,
    updateInsight,
    removeInsight,
    upsertStance,
    markStanceMessageAnswered,
    removeStance,
    incrementGuideExchange,
    setGuideCrisisTriggered,
    setPendingCrossCheck,
    clearGuideSession,
    clearAssessmentDirty,
    judgeMode,
    recordRuleFeedback,
  };
}
