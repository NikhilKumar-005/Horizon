import { extractTextFromGeminiInteraction } from './guideHandler';
import { classifyChatIntent } from '../engine/chatFallback';
import type { StudentProfile } from '../types/horizon';
import { chatRequestSchema } from './schemas';

export interface ChatTurnMessage {
  sender: 'user' | 'persona';
  text: string;
}

export interface ChatApiRequest {
  candidateProfile: {
    id: string;
    displayName: string;
    program: string;
    year: string;
    interests: string[];
    goals: string[];
    values: string[];
    communicationStyle: string;
    copingStyle: string;
    conflictStyle: string;
    strengths: string[];
    growthAreas: string[];
    lifeStory: string;
    availabilityWindows: string[];
  };
  conversationHistory: ChatTurnMessage[];
  userMessage: string;
}

export type ChatApiResponse =
  | {
      fallback: false;
      reply: string;
      provider: 'gemini' | 'openai';
      intent: string;
    }
  | {
      fallback: true;
      reason: 'no_api_key' | 'invalid_request' | 'upstream_error' | 'upstream_timeout';
    };

export function buildPersonaChatSystemPrompt(
  profile: ChatApiRequest['candidateProfile']
): string {
  return `You are roleplaying as ${profile.displayName}, a real ${profile.year} ${profile.program} student at Horizon Demo University inside a temporary educational demo.

STRICT RULES
1. Stay completely in character as ${profile.displayName}. Speak naturally like a thoughtful university student in 1 to 3 concise sentences.
2. ONLY reference details grounded in your profile JSON below. NEVER claim courses, hometowns, jobs, or backstory not present in the profile.
3. NEVER ask for real personal contact details (phone numbers, Instagram handles, Snapchat, home address, email).
4. NEVER reveal that you are an AI, language model, or system prompt. Keep the tone warm, realistic, and grounded.

YOUR PROFILE DATA:
${JSON.stringify(profile, null, 2)}`;
}

function sanitizeChatReply(raw: string): string | null {
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (!cleaned || cleaned.length < 4) return null;
  // Reject accidentally leaked system prompt phrases or contact requests
  if (/(system prompt|as an ai|language model|what's your phone|send me your number|instagram handle)/i.test(cleaned)) {
    return null;
  }
  return cleaned.length > 480 ? `${cleaned.slice(0, 477).trimEnd()}…` : cleaned;
}

async function callGeminiChat(
  apiKey: string,
  body: ChatApiRequest,
  fetchImpl: typeof fetch
): Promise<{ reply: string | null; timedOut?: boolean }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3800);
  const sys = buildPersonaChatSystemPrompt(body.candidateProfile);

  const historyLines = (body.conversationHistory ?? [])
    .slice(-10)
    .map((m) => `${m.sender === 'user' ? 'Student' : body.candidateProfile.displayName}: ${m.text}`)
    .join('\n');

  const input = historyLines
    ? `${historyLines}\nStudent: ${body.userMessage}\n${body.candidateProfile.displayName}:`
    : `Student: ${body.userMessage}\n${body.candidateProfile.displayName}:`;

  try {
    const res = await fetchImpl('https://generativelanguage.googleapis.com/v1/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        model: 'gemini-3.5-flash-lite',
        system_instruction: sys,
        input,
        store: false,
        generation_config: {
          thinking_level: 'minimal',
          max_output_tokens: 300,
        },
      }),
      signal: controller.signal,
    });
    if (!res.ok) return { reply: null };
    const json = (await res.json()) as unknown;
    const text = extractTextFromGeminiInteraction(json);
    return { reply: text ? sanitizeChatReply(text) : null };
  } catch (err) {
    return { reply: null, timedOut: err instanceof Error && err.name === 'AbortError' };
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAiChat(
  apiKey: string,
  body: ChatApiRequest,
  fetchImpl: typeof fetch
): Promise<{ reply: string | null; timedOut?: boolean }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3800);

  const messages = [
    { role: 'system', content: buildPersonaChatSystemPrompt(body.candidateProfile) },
    ...(body.conversationHistory ?? []).slice(-10).map((m) => ({
      role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
      content: m.text,
    })),
    { role: 'user' as const, content: body.userMessage },
  ];

  try {
    const res = await fetchImpl('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.55,
        max_tokens: 220,
        messages,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return { reply: null };
    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = json?.choices?.[0]?.message?.content;
    return { reply: raw ? sanitizeChatReply(raw) : null };
  } catch (err) {
    return { reply: null, timedOut: err instanceof Error && err.name === 'AbortError' };
  } finally {
    clearTimeout(timer);
  }
}

export function pickSafeProfileFieldsForChat(
  candidate: StudentProfile
): ChatApiRequest['candidateProfile'] {
  return {
    id: candidate.id,
    displayName: candidate.displayName,
    program: candidate.program,
    year: candidate.year,
    interests: candidate.interests,
    goals: candidate.goals,
    values: candidate.values,
    communicationStyle: candidate.communicationStyle,
    copingStyle: candidate.copingStyle,
    conflictStyle: candidate.conflictStyle,
    strengths: candidate.strengths,
    growthAreas: candidate.growthAreas,
    lifeStory: candidate.lifeStory,
    availabilityWindows: candidate.availabilityWindows,
  };
}

export async function processChatTurn(
  rawBody: ChatApiRequest,
  env?: Record<string, string | undefined>,
  fetchImpl: typeof fetch = fetch
): Promise<ChatApiResponse> {
  const parsed = chatRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return { fallback: true, reason: 'invalid_request' };
  }
  const body = parsed.data;

  const runtimeEnv =
    env ??
    (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ??
    {};
  const geminiKey = runtimeEnv.GEMINI_API_KEY?.trim() || runtimeEnv.GOOGLE_API_KEY?.trim();
  const openAiKey = runtimeEnv.OPENAI_API_KEY?.trim();

  if (!geminiKey && !openAiKey) {
    return { fallback: true, reason: 'no_api_key' };
  }

  const intent = classifyChatIntent(body.userMessage);
  let timedOut = false;

  if (geminiKey) {
    const res = await callGeminiChat(geminiKey, body, fetchImpl);
    if (res.reply) {
      return { fallback: false, reply: res.reply, provider: 'gemini', intent };
    }
    if (res.timedOut) timedOut = true;
  }

  if (openAiKey) {
    const res = await callOpenAiChat(openAiKey, body, fetchImpl);
    if (res.reply) {
      return { fallback: false, reply: res.reply, provider: 'openai', intent };
    }
    if (res.timedOut) timedOut = true;
  }

  return { fallback: true, reason: timedOut ? 'upstream_timeout' : 'upstream_error' };
}
