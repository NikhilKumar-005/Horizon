import { GUIDE_AUTOFILL_SEQUENCE } from '@/data/guideAutofillSample';
import { pickOpeningGuidePrompt, type GuideTopicId } from '@/engine/guideFallback';
import type { GuideMessage } from '@/lib/demoStore';
import type { MbtiAssessmentProfile, StudentInsight, StudentStance } from '@/types/horizon';

interface StreamAutofillArgs {
  token: number;
  reducedMotion: boolean;
  mbtiResult: MbtiAssessmentProfile | null;
  isStale: () => boolean;
  setThinking: (thinking: boolean) => void;
  setCurrentTopic: (topic: GuideTopicId) => void;
  appendGuideMessage: (msg: GuideMessage) => void;
  addCoveredTopic: (topic: string) => void;
  upsertInsight: (ins: StudentInsight) => void;
  upsertStance: (stance: StudentStance) => void;
  incrementGuideExchange: () => void;
}

export async function streamGuideAutofillSequence({
  reducedMotion,
  mbtiResult,
  isStale,
  setThinking,
  setCurrentTopic,
  appendGuideMessage,
  addCoveredTopic,
  upsertInsight,
  upsertStance,
  incrementGuideExchange,
}: StreamAutofillArgs): Promise<boolean> {
  const stepPause = (ms: number) =>
    new Promise<void>((resolve) => {
      window.setTimeout(resolve, reducedMotion ? 10 : ms);
    });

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
  if (isStale()) return false;

  for (let i = 0; i < GUIDE_AUTOFILL_SEQUENCE.length; i += 1) {
    if (isStale()) return false;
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
      if (isStale()) return false;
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
    if (isStale()) return false;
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
      if (isStale()) return false;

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

    const nextTopicId = GUIDE_AUTOFILL_SEQUENCE[i + 1]?.topic ?? 'semester_goal';
    setCurrentTopic(nextTopicId);
    await stepPause(170);
  }

  return !isStale();
}
