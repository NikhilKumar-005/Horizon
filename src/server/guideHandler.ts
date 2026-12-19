import { CRISIS_SUPPORT_REPLY, detectCrisisSignal } from '../engine/guideFallback';
import {
  GUIDE_SYSTEM_PROMPT,
  VALID_GUIDE_TOPICS,
  VALID_INSIGHT_THEMES,
  formatGuideUserPrompt,
  type GuideApiRequest,
  type GuideApiResponse,
  type GuideApiSuccessResponse,
} from './guidePrompt';
import {
  extractTextFromGeminiInteraction,
  isQuoteGrounded,
  normalizeTopic,
  sanitizeLlmGuidePayload,
} from './guideSanitizer';
import { guideRequestSchema } from './schemas';

export {
  GUIDE_SYSTEM_PROMPT,
  extractTextFromGeminiInteraction,
  isQuoteGrounded,
  sanitizeLlmGuidePayload,
  type GuideApiRequest,
  type GuideApiResponse,
  type GuideApiSuccessResponse,
};

type ProviderCallOutcome =
  | { kind: 'ok'; data: GuideApiSuccessResponse }
  | { kind: 'timeout' }
  | { kind: 'error' };

async function callGeminiGuide(
  apiKey: string,
  body: GuideApiRequest,
  userTexts: string[],
  fetchImpl: typeof fetch
): Promise<ProviderCallOutcome> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3800);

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

    if (!response.ok) return { kind: 'error' };
    const json = (await response.json()) as unknown;
    const text = extractTextFromGeminiInteraction(json);
    if (!text) return { kind: 'error' };

    const sanitized = sanitizeLlmGuidePayload(
      text,
      userTexts,
      body.uncoveredTopics,
      body.currentTopic,
      body.resolvingCrossCheckDim ?? null
    );
    if (!sanitized) return { kind: 'error' };

    return { kind: 'ok', data: { ...sanitized, provider: 'gemini' } };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { kind: 'timeout' };
    }
    return { kind: 'error' };
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAiGuide(
  apiKey: string,
  body: GuideApiRequest,
  userTexts: string[],
  fetchImpl: typeof fetch
): Promise<ProviderCallOutcome> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3800);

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

    if (!response.ok) return { kind: 'error' };
    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = json?.choices?.[0]?.message?.content;
    if (!text) return { kind: 'error' };

    const sanitized = sanitizeLlmGuidePayload(
      text,
      userTexts,
      body.uncoveredTopics,
      body.currentTopic,
      body.resolvingCrossCheckDim ?? null
    );
    if (!sanitized) return { kind: 'error' };

    return { kind: 'ok', data: { ...sanitized, provider: 'openai' } };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { kind: 'timeout' };
    }
    return { kind: 'error' };
  } finally {
    clearTimeout(timer);
  }
}

export async function processGuideTurn(
  rawBody: GuideApiRequest,
  env?: Record<string, string | undefined>,
  fetchImpl: typeof fetch = fetch
): Promise<GuideApiResponse> {
  const parsed = guideRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return { fallback: true, reason: 'invalid_request' };
  }
  const body = parsed.data as GuideApiRequest;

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

  let timedOut = false;

  if (geminiKey) {
    const res = await callGeminiGuide(geminiKey, body, userTexts, fetchImpl);
    if (res.kind === 'ok') return res.data;
    if (res.kind === 'timeout') timedOut = true;
  }

  if (openAiKey) {
    const res = await callOpenAiGuide(openAiKey, body, userTexts, fetchImpl);
    if (res.kind === 'ok') return res.data;
    if (res.kind === 'timeout') timedOut = true;
  }

  return { fallback: true, reason: timedOut ? 'upstream_timeout' : 'upstream_error' };
}
