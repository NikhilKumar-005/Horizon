import { GUIDE_TOPIC_FLOW, type GuideTopicId } from '../engine/guideFallback';
import type { InsightTheme, MbtiDimension, StudentInsight } from '../types/horizon';
import {
  VALID_GUIDE_TOPICS,
  VALID_INSIGHT_THEMES,
  type GuideApiSuccessResponse,
} from './guidePrompt';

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

export function normalizeTopic(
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
