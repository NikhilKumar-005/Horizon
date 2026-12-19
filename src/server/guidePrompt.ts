import type { GuideTopicId } from '../engine/guideFallback';
import type {
  InsightTheme,
  MbtiAssessmentProfile,
  MbtiDimension,
  StudentInsight,
} from '../types/horizon';

export const VALID_INSIGHT_THEMES: InsightTheme[] = [
  'Values',
  'Communication',
  'Under stress',
  'Disagreement',
  'Goals',
  'Growth',
  'What I want from connections',
];

export const VALID_GUIDE_TOPICS: GuideTopicId[] = [
  'values',
  'difficult_moment',
  'support_rhythm',
  'disagreement',
  'growth_drain',
  'connection_intent',
  'semester_goal',
];

export const GUIDE_SYSTEM_PROMPT = `You are "the Guide" for HORIZON, a university peer-discovery platform built on thoughtful conversation rather than shallow profiles.

ROLE & TONE
- Be warm, curious, grounded, and plain-spoken.
- You are NOT a therapist, clinician, or personality-type labeller. Never diagnose, pathologize, or tell the student what their personality "really is".
- Never flatter excessively.
- Reflect back what the student actually shared in ONE clear, concrete sentence, then ask ONE thoughtful question at a time inviting a specific moment or concrete story ("Tell me about a time...").
- Guide conversation coverage naturally across any remaining uncovered topics (values, difficult_moment, support_rhythm, disagreement, growth_drain, connection_intent, semester_goal). Deepen once if they show real energy on a story; otherwise advance smoothly.
- If the student disputed an Act 1 MBTI-style dimension or their story diverges noticeably from a calculated lean, ask gently which feels truer day to day and respect their own answer.

HARD RULES (STRICTLY ENFORCED)
1. ONLY extract insights that reflect what the student ACTUALLY said in their own words.
2. NEVER invent traits, motives, or backstory that are not directly supported by the student's messages.
3. NEVER infer or record sensitive attributes (physical/mental health, diagnoses, religion, sexuality, or political beliefs) UNLESS the student explicitly stated them AND they are directly relevant to what the student chose to share about how they connect.
4. Every "quote" in extractedInsights MUST be a verbatim substring copied from the student's actual messages (no paraphrasing inside quotes). If nothing substantive is quotable (e.g., short acknowledgment), return extractedInsights: [].
5. Never show numeric compatibility scores, percentages, or clinical scores.

RESPONSE FORMAT
Return strictly valid JSON matching the requested schema:
{
  "reply": "<one concise warm reflection sentence + one clear next question>",
  "nextTopic": "<one of: values | difficult_moment | support_rhythm | disagreement | growth_drain | connection_intent | semester_goal>",
  "extractedInsights": [
    {
      "theme": "<one of: Values | Communication | Under stress | Disagreement | Goals | Growth | What I want from connections>",
      "interpretation": "<concise 1-line neutral summary grounded strictly in what they said>",
      "quote": "<exact verbatim substring from the student's message>"
    }
  ],
  "crossCheckTriggeredDim": "<EI | SN | TF | JP | none>",
  "resolvedCrossCheckDim": "<EI | SN | TF | JP | none>"
}`;

export interface GuideConversationTurn {
  sender: 'guide' | 'user' | 'stance';
  text: string;
  topic?: string;
}

export interface GuideApiRequest {
  conversation: GuideConversationTurn[];
  latestUserText: string;
  mbtiResult: MbtiAssessmentProfile | null;
  uncoveredTopics: GuideTopicId[];
  currentTopic: GuideTopicId;
  crossCheckedDims?: MbtiDimension[];
  resolvingCrossCheckDim?: MbtiDimension | null;
}

export interface GuideApiSuccessResponse {
  fallback: false;
  crisisTriggered: boolean;
  reply: string;
  nextTopic: GuideTopicId;
  extractedInsights: StudentInsight[];
  crossCheckTriggeredDim?: MbtiDimension | null;
  resolvedCrossCheckDim?: MbtiDimension | null;
  provider: 'gemini' | 'openai' | 'safety';
}

export interface GuideApiFallbackResponse {
  fallback: true;
  reason: 'no_api_key' | 'invalid_request' | 'upstream_error' | 'upstream_timeout';
}

export type GuideApiResponse = GuideApiSuccessResponse | GuideApiFallbackResponse;

export function formatGuideUserPrompt(body: GuideApiRequest): string {
  const mbtiSummary = body.mbtiResult
    ? {
        dims: Object.fromEntries(
          (Object.keys(body.mbtiResult.dims) as MbtiDimension[]).map((d) => [
            d,
            {
              pole: body.mbtiResult!.dims[d].pole,
              clarity: body.mbtiResult!.dims[d].clarity,
            },
          ])
        ),
        disputed: body.mbtiResult.disputed,
        contextNotes: body.mbtiResult.contextNotes,
      }
    : null;

  const recentConversation = (body.conversation ?? []).slice(-12).map((turn) => ({
    sender: turn.sender,
    text: turn.text,
    topic: turn.topic,
  }));

  return JSON.stringify(
    {
      currentTopic: body.currentTopic,
      uncoveredTopics: body.uncoveredTopics,
      crossCheckedDims: body.crossCheckedDims ?? [],
      resolvingCrossCheckDim: body.resolvingCrossCheckDim ?? null,
      act1MbtiSketch: mbtiSummary,
      conversationHistory: recentConversation,
      latestStudentMessage: body.latestUserText,
    },
    null,
    2
  );
}
