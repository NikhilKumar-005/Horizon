import { generateScriptedPersonaReply } from '@/engine/chatFallback';
import type { StudentProfile } from '@/types/horizon';

export const CHAT_TIMEOUT_MS = 4000;

export interface ChatClientMessage {
  sender: 'user' | 'persona';
  text: string;
}

export interface ChatClientResult {
  reply: string;
  source: 'llm' | 'scripted';
}

function stripPublicChatPayload(candidate: StudentProfile) {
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

export async function requestPersonaChatReply(
  input: {
    candidate: StudentProfile;
    history: ChatClientMessage[];
    userMessage: string;
    turnCount: number;
  },
  options?: {
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
  }
): Promise<ChatClientResult> {
  const cleanMsg = input.userMessage.trim();
  const fetchImpl = options?.fetchImpl ?? fetch;
  const timeoutMs = options?.timeoutMs ?? CHAT_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        candidateProfile: stripPublicChatPayload(input.candidate),
        conversationHistory: input.history.slice(-10),
        userMessage: cleanMsg,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      return {
        reply: generateScriptedPersonaReply(input.candidate, cleanMsg, input.turnCount),
        source: 'scripted',
      };
    }

    const payload = (await res.json()) as {
      fallback?: boolean;
      reply?: string;
    };

    if (!payload || payload.fallback === true || !payload.reply?.trim()) {
      return {
        reply: generateScriptedPersonaReply(input.candidate, cleanMsg, input.turnCount),
        source: 'scripted',
      };
    }

    return {
      reply: payload.reply.trim(),
      source: 'llm',
    };
  } catch {
    return {
      reply: generateScriptedPersonaReply(input.candidate, cleanMsg, input.turnCount),
      source: 'scripted',
    };
  } finally {
    clearTimeout(timer);
  }
}
