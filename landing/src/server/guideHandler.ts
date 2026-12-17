import {
  CRISIS_SUPPORT_REPLY,
  GUIDE_TOPIC_FLOW,
  detectCrisisSignal,
  type GuideTopicId,
} from '../engine/guideFallback';
import type {
  InsightTheme,
  MbtiAssessmentProfile,
  MbtiDimension,
  StudentInsight,
} from '../engine/types';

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

const SENSITIVE_TERM_PATTERN =
  /\b(diagnos(?:is|ed)?|disorder|adhd|autis(?:m|tic)|bipolar|clinical depression|anxiety disorder|ptsd|psychiatr(?:ic|y)|medicat(?:ion|ed)|christian(?:ity)?|muslim|islam(?:ic)?|jewish|judaism|hindu(?:ism)?|buddhis(?:t|m)|atheis(?:t|m)|catholic|protestant|lgbtq?|queer|gay|lesbian|bisexual|transgender|heterosexual|homosexual|democrat(?:ic)?|republican|socialist|conservative|liberal|trump|biden)\b/i;

function normalizeForMatch(raw: string): string {
  return raw
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Verifies a model-proposed quote exists verbatim (modulo typography/whitespace normalization)
 * in the student's actual messages. Returns the genuine student-authored substring, or null.
 */
export function isQuoteGrounded(rawQuote: string, userTexts: string[]): string | null {
  if (typeof rawQuote !== 'string') return null;
  const cleanedQuote = normalizeForMatch(rawQuote).replace(/^["'….\s]+|["'….\s]+$/g, '');
  if (cleanedQuote.length < 6) return null;

  const lowerCandidate = cleanedQuote.toLowerCase();
  for (const userMsg of userTexts) {
    const normMsg = normalizeForMatch(userMsg);
    const idx = normMsg.toLowerCase().indexOf(lowerCandidate);
    if (idx !== -1) {
      const exactSlice = normMsg.slice(idx, idx + cleanedQuote.length).trim();
      if (exactSlice.length >= 6) {
        return exactSlice.length > 180 ? `${exactSlice.slice(0, 177).trimEnd()}…` : exactSlice;
      }
    }
  }
  return null;
}

function normalizeTheme(rawTheme: unknown, fallbackTopic: GuideTopicId): InsightTheme {
  if (typeof rawTheme === 'string') {
    const exact = VALID_INSIGHT_THEMES.find(
      (t) => t.toLowerCase() === rawTheme.trim().toLowerCase()
    );
    if (exact) return exact;
  }
  const node = GUIDE_TOPIC_FLOW.find((n) => n.topic === fallbackTopic);
  return node?.theme ?? 'Values';
}

function normalizeTopic(
  rawTopic: unknown,
  uncoveredTopics: GuideTopicId[],
  currentTopic: GuideTopicId
): GuideTopicId {
  if (
    typeof rawTopic === 'string' &&
    VALID_GUIDE_TOPICS.includes(rawTopic as GuideTopicId)
  ) {
    return rawTopic as GuideTopicId;
  }
  return uncoveredTopics[0] ?? currentTopic;
}

function parseDimFlag(rawDim: unknown): MbtiDimension | null {
  if (rawDim === 'EI' || rawDim === 'SN' || rawDim === 'TF' || rawDim === 'JP') {
    return rawDim;
  }
  return null;
}

/**
 * Extracts text payload from a Gemini Interactions REST JSON response (`v1/interactions`)
 * or compatible output representations.
 */
export function extractTextFromGeminiInteraction(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;

  if (typeof obj.output_text === 'string' && obj.output_text.trim()) {
    return obj.output_text.trim();
  }

  // Primary v1 Interactions response shape: steps[] -> trailing model_output step content[]
  if (Array.isArray(obj.steps)) {
    const textChunks: string[] = [];
    for (let i = obj.steps.length - 1; i >= 0; i -= 1) {
      const step = obj.steps[i] as Record<string, unknown> | undefined;
      if (!step || step.type !== 'model_output') continue;
      if (Array.isArray(step.content)) {
        const parts = step.content
          .map((c) => (c && typeof c === 'object' ? (c as Record<string, unknown>).text : null))
          .filter((t): t is string => typeof t === 'string' && t.trim().length > 0);
        if (parts.length > 0) {
          textChunks.unshift(parts.join(''));
          break;
        }
      }
    }
    if (textChunks.length > 0) return textChunks.join('').trim();
  }

  // Secondary outputs[] representation
  if (Array.isArray(obj.outputs)) {
    for (let i = obj.outputs.length - 1; i >= 0; i -= 1) {
      const out = obj.outputs[i] as Record<string, unknown> | undefined;
      if (!out) continue;
      if (typeof out.text === 'string' && out.text.trim()) {
        return out.text.trim();
      }
    }
  }

  return null;
}

function stripJsonFence(text: string): string {
  const trimmed = text.trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : trimmed;
}

export function sanitizeLlmGuidePayload(
  rawText: string,
  userTexts: string[],
  uncoveredTopics: GuideTopicId[],
  currentTopic: GuideTopicId,
  resolvingCrossCheckDim: MbtiDimension | null = null
): Omit<GuideApiSuccessResponse, 'provider'> | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripJsonFence(rawText));
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== 'object') return null;
  const obj = parsed as Record<string, unknown>;

  const reply = typeof obj.reply === 'string' ? obj.reply.trim() : '';
  if (!reply) return null;

  const nextTopic = normalizeTopic(obj.nextTopic, uncoveredTopics, currentTopic);
  const combinedUserText = userTexts.join(' ');
  const rawInsights = Array.isArray(obj.extractedInsights) ? obj.extractedInsights : [];

  const extractedInsights: StudentInsight[] = [];
  for (let i = 0; i < rawInsights.length && extractedInsights.length < 2; i += 1) {
    const item = rawInsights[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;

    const interpretation =
      typeof rec.interpretation === 'string'
        ? rec.interpretation.replace(/\s+/g, ' ').trim()
        : '';
    const groundedQuote = isQuoteGrounded(String(rec.quote ?? ''), userTexts);

    if (!interpretation || interpretation.length < 6 || !groundedQuote) {
      continue;
    }

    // Drop any sensitive attribute claim when no sensitive category appeared in the student's own words
    if (
      SENSITIVE_TERM_PATTERN.test(interpretation) &&
      !SENSITIVE_TERM_PATTERN.test(combinedUserText)
    ) {
      continue;
    }

    extractedInsights.push({
      id: `ins-llm-${Date.now()}-${i}`,
      theme: normalizeTheme(rec.theme, currentTopic),
      interpretation:
        interpretation.length > 160 ? `${interpretation.slice(0, 157).trimEnd()}…` : interpretation,
      quote: groundedQuote,
      userConfirmed: Boolean(resolvingCrossCheckDim),
      visibility: 'matching_only',
    });
  }

  const resolvedCrossCheckDim =
    resolvingCrossCheckDim ?? parseDimFlag(obj.resolvedCrossCheckDim);
  const crossCheckTriggeredDim = resolvedCrossCheckDim
    ? null
    : parseDimFlag(obj.crossCheckTriggeredDim);

  return {
    fallback: false,
    crisisTriggered: false,
    reply,
    nextTopic,
    extractedInsights,
    crossCheckTriggeredDim,
    resolvedCrossCheckDim,
  };
}

function formatGuideUserPrompt(body: GuideApiRequest): string {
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

async function callGeminiGuide(
  apiKey: string,
  body: GuideApiRequest,
  userTexts: string[],
  fetchImpl: typeof fetch
): Promise<GuideApiSuccessResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const response = await fetchImpl('https://generativelanguage.googleapis.com/v1/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        model: 'gemini-3.5-flash-lite',
        system_instruction: GUIDE_SYSTEM_PROMPT,
        input: formatGuideUserPrompt(body),
        store: false,
        generation_config: {
          thinking_level: 'minimal',
          max_output_tokens: 1024,
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: { type: 'string' },
              nextTopic: { type: 'string', enum: VALID_GUIDE_TOPICS },
              extractedInsights: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    theme: { type: 'string', enum: VALID_INSIGHT_THEMES },
                    interpretation: { type: 'string' },
                    quote: { type: 'string' },
                  },
                  required: ['theme', 'interpretation', 'quote'],
                },
              },
              crossCheckTriggeredDim: {
                type: 'string',
                enum: ['EI', 'SN', 'TF', 'JP', 'none'],
              },
              resolvedCrossCheckDim: {
                type: 'string',
                enum: ['EI', 'SN', 'TF', 'JP', 'none'],
              },
            },
            required: ['reply', 'nextTopic', 'extractedInsights'],
          },
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) return null;
    const json = (await response.json()) as unknown;
    const text = extractTextFromGeminiInteraction(json);
    if (!text) return null;

    const sanitized = sanitizeLlmGuidePayload(
      text,
      userTexts,
      body.uncoveredTopics,
      body.currentTopic,
      body.resolvingCrossCheckDim ?? null
    );
    if (!sanitized) return null;

    return { ...sanitized, provider: 'gemini' };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAiGuide(
  apiKey: string,
  body: GuideApiRequest,
  userTexts: string[],
  fetchImpl: typeof fetch
): Promise<GuideApiSuccessResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const response = await fetchImpl('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.4,
        max_tokens: 550,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: GUIDE_SYSTEM_PROMPT },
          { role: 'user', content: formatGuideUserPrompt(body) },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) return null;
    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = json?.choices?.[0]?.message?.content;
    if (!text) return null;

    const sanitized = sanitizeLlmGuidePayload(
      text,
      userTexts,
      body.uncoveredTopics,
      body.currentTopic,
      body.resolvingCrossCheckDim ?? null
    );
    if (!sanitized) return null;

    return { ...sanitized, provider: 'openai' };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function processGuideTurn(
  body: GuideApiRequest,
  env?: Record<string, string | undefined>,
  fetchImpl: typeof fetch = fetch
): Promise<GuideApiResponse> {
  if (!body || typeof body.latestUserText !== 'string') {
    return { fallback: true, reason: 'invalid_request' };
  }

  // Crisis safety ALWAYS runs locally before touching any external model
  if (detectCrisisSignal(body.latestUserText)) {
    return {
      fallback: false,
      crisisTriggered: true,
      reply: CRISIS_SUPPORT_REPLY,
      nextTopic: normalizeTopic(body.currentTopic, body.uncoveredTopics ?? [], 'values'),
      extractedInsights: [],
      provider: 'safety',
    };
  }

  const runtimeEnv =
    env ??
    (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ??
    {};
  const geminiKey = runtimeEnv.GEMINI_API_KEY?.trim() || runtimeEnv.GOOGLE_API_KEY?.trim();
  const openAiKey = runtimeEnv.OPENAI_API_KEY?.trim();

  if (!geminiKey && !openAiKey) {
    return { fallback: true, reason: 'no_api_key' };
  }

  const userTexts = [
    body.latestUserText,
    ...(body.conversation ?? []).filter((t) => t.sender === 'user').map((t) => t.text),
  ];

  if (geminiKey) {
    const res = await callGeminiGuide(geminiKey, body, userTexts, fetchImpl);
    if (res) return res;
  }

  if (openAiKey) {
    const res = await callOpenAiGuide(openAiKey, body, userTexts, fetchImpl);
    if (res) return res;
  }

  return { fallback: true, reason: 'upstream_error' };
}
