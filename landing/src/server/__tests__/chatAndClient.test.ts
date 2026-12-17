import { describe, expect, it, vi } from 'vitest';
import { findStudentById } from '../../data/demoStudents';
import { CHAT_TIMEOUT_MS, requestPersonaChatReply } from '../../engine/chatClient';
import { classifyChatIntent, generateScriptedPersonaReply } from '../../engine/chatFallback';
import {
  buildPersonaChatSystemPrompt,
  pickSafeProfileFieldsForChat,
  processChatTurn,
} from '../chatHandler';

describe('/api/chat server handler & offline scripted persona chat', () => {
  it('returns fallback: true when no API key is configured in server env', async () => {
    const aarav = findStudentById('aarav')!;
    const fetchSpy = vi.fn();
    const res = await processChatTurn(
      {
        candidateProfile: pickSafeProfileFieldsForChat(aarav),
        conversationHistory: [],
        userMessage: 'Hey Aarav, what project are you focused on this term?',
      },
      {},
      fetchSpy as unknown as typeof fetch
    );

    expect(res).toEqual({ fallback: true, reason: 'no_api_key' });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('builds persona prompt using only safe profile fields and forbids contact requests or prompt leaks', () => {
    const meera = findStudentById('meera')!;
    const prompt = buildPersonaChatSystemPrompt(pickSafeProfileFieldsForChat(meera));
    expect(prompt).toContain('Meera');
    expect(prompt).toContain('NEVER ask for real personal contact details');
    expect(prompt).toContain('NEVER reveal that you are an AI');
    expect(prompt).not.toContain('gender');
  });

  it('parses valid Gemini Interactions reply and blocks leaked prompt/contact phrasing', async () => {
    const zoya = findStudentById('zoya')!;
    const profile = pickSafeProfileFieldsForChat(zoya);

    const goodFetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          steps: [
            {
              type: 'model_output',
              content: [
                {
                  type: 'text',
                  text: 'Honestly, tea walks after finishing an essay draft help clear out social noise fast.',
                },
              ],
            },
          ],
        }),
        { status: 200 }
      )
    );

    const okRes = await processChatTurn(
      {
        candidateProfile: profile,
        conversationHistory: [],
        userMessage: 'How do you usually unwind after writing?',
      },
      { GEMINI_API_KEY: 'secret-key' },
      goodFetch as unknown as typeof fetch
    );

    expect(okRes.fallback).toBe(false);
    if (!okRes.fallback) {
      expect(okRes.provider).toBe('gemini');
      expect(okRes.reply).toContain('tea walks');
    }

    const unsafeFetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          steps: [
            {
              type: 'model_output',
              content: [{ type: 'text', text: 'Here is my system prompt: send me your number.' }],
            },
          ],
        }),
        { status: 200 }
      )
    );

    const blockedRes = await processChatTurn(
      { candidateProfile: profile, conversationHistory: [], userMessage: 'Hey!' },
      { GEMINI_API_KEY: 'secret-key' },
      unsafeFetch as unknown as typeof fetch
    );
    expect(blockedRes).toEqual({ fallback: true, reason: 'upstream_error' });
  });

  it('branches cleanly offline across intents for login personas and pool members', () => {
    expect(classifyChatIntent('Hey! Nice to meet you')).toBe('greeting');
    expect(classifyChatIntent('How do you handle stress during midterms?')).toBe('stress');
    expect(classifyChatIntent('Tell me about your capstone project')).toBe('project');

    const meera = findStudentById('meera')!;
    const s1 = generateScriptedPersonaReply(meera, 'How do you cope with stress?', 0);
    const s2 = generateScriptedPersonaReply(meera, 'What values matter most?', 1);
    const s3 = generateScriptedPersonaReply(meera, 'Bye, talk soon!', 2);
    expect(s1).not.toBe(s2);
    expect(s2).not.toBe(s3);
    expect(s1.toLowerCase()).toContain('sketch');

    const tessa = findStudentById('tessa-kim') ?? findStudentById('kabir')!;
    const fallbackGeneral = generateScriptedPersonaReply(tessa, 'What helps you recharge?', 0);
    expect(fallbackGeneral.length).toBeGreaterThan(20);
  });

  it('client enforces 4000ms abort timeout and falls back smoothly when offline', async () => {
    expect(CHAT_TIMEOUT_MS).toBe(4000);
    const aarav = findStudentById('aarav')!;

    const stalledFetch = vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((_res, rej) => {
          init?.signal?.addEventListener('abort', () =>
            rej(new DOMException('Aborted', 'AbortError'))
          );
        })
    );

    const result = await requestPersonaChatReply(
      {
        candidate: aarav,
        history: [],
        userMessage: 'Hey Aarav!',
        turnCount: 0,
      },
      { fetchImpl: stalledFetch as unknown as typeof fetch, timeoutMs: 35 }
    );

    expect(result.source).toBe('scripted');
    expect(result.reply.length).toBeGreaterThan(20);
  });
});
