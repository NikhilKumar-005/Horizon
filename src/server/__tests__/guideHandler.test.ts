import { describe, expect, it, vi } from 'vitest';
import {
  GUIDE_SYSTEM_PROMPT,
  extractTextFromGeminiInteraction,
  isQuoteGrounded,
  processGuideTurn,
  sanitizeLlmGuidePayload,
} from '../guideHandler';

describe('/api/guide server handler', () => {
  it('includes strict anti-hallucination and sensitive-attribute hard rules in the system prompt', () => {
    expect(GUIDE_SYSTEM_PROMPT).toContain('ONLY extract insights that reflect what the student ACTUALLY said');
    expect(GUIDE_SYSTEM_PROMPT).toContain('NEVER infer or record sensitive attributes');
    expect(GUIDE_SYSTEM_PROMPT).toContain('verbatim substring');
  });

  it('returns clean fallback flag without calling fetch when no server API key exists', async () => {
    const fetchSpy = vi.fn();
    const res = await processGuideTurn(
      {
        conversation: [],
        latestUserText: 'Honesty matters more than polite silence to me.',
        mbtiResult: null,
        uncoveredTopics: ['difficult_moment'],
        currentTopic: 'values',
      },
      {},
      fetchSpy as unknown as typeof fetch
    );

    expect(res).toEqual({ fallback: true, reason: 'no_api_key' });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('stops on crisis signals before calling any model and stores zero insights', async () => {
    const fetchSpy = vi.fn();
    const res = await processGuideTurn(
      {
        conversation: [],
        latestUserText: 'Honestly I just want to die tonight and cannot keep going.',
        mbtiResult: null,
        uncoveredTopics: ['difficult_moment'],
        currentTopic: 'values',
      },
      { GEMINI_API_KEY: 'test-server-secret' },
      fetchSpy as unknown as typeof fetch
    );

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(res.fallback).toBe(false);
    if (!res.fallback) {
      expect(res.crisisTriggered).toBe(true);
      expect(res.extractedInsights).toEqual([]);
      expect(res.reply).toContain('988');
    }
  });

  it('parses Gemini Interactions v1 response and filters out hallucinated quotes & unstated sensitive traits', async () => {
    const userMsg =
      'When deadlines stack up I usually take a quiet forty-minute walk by the river before talking.';

    const mockFetch = vi.fn(async (url: string, init?: RequestInit) => {
      expect(url).toBe('https://generativelanguage.googleapis.com/v1/interactions');
      const headers = init?.headers as Record<string, string>;
      expect(headers['x-goog-api-key']).toBe('server-key-only');

      return new Response(
        JSON.stringify({
          id: 'int-123',
          status: 'completed',
          steps: [
            {
              type: 'model_output',
              content: [
                {
                  type: 'text',
                  text: JSON.stringify({
                    reply:
                      'Walking to clear your head first makes real sense. After you steady yourself, how do you like a friend to check in?',
                    nextTopic: 'support_rhythm',
                    extractedInsights: [
                      {
                        theme: 'Under stress',
                        interpretation: 'Steadies alone with a quiet walk before talking to others',
                        quote: 'take a quiet forty-minute walk by the river before talking',
                      },
                      {
                        theme: 'Values',
                        interpretation: 'Invented claim with fabricated quote',
                        quote: 'always debates aggressively at dinner',
                      },
                      {
                        theme: 'Communication',
                        interpretation: 'Lives with diagnosed anxiety disorder',
                        quote: 'When deadlines stack up',
                      },
                    ],
                    crossCheckTriggeredDim: 'none',
                    resolvedCrossCheckDim: 'none',
                  }),
                },
              ],
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const res = await processGuideTurn(
      {
        conversation: [{ sender: 'user', text: userMsg, topic: 'difficult_moment' }],
        latestUserText: userMsg,
        mbtiResult: null,
        uncoveredTopics: ['support_rhythm'],
        currentTopic: 'difficult_moment',
      },
      { GEMINI_API_KEY: 'server-key-only' },
      mockFetch as unknown as typeof fetch
    );

    expect(res.fallback).toBe(false);
    if (!res.fallback) {
      expect(res.provider).toBe('gemini');
      expect(res.nextTopic).toBe('support_rhythm');
      // Only the genuinely grounded, non-sensitive insight survives!
      expect(res.extractedInsights).toHaveLength(1);
      expect(res.extractedInsights[0].quote).toBe(
        'take a quiet forty-minute walk by the river before talking'
      );
      expect(res.extractedInsights[0].visibility).toBe('matching_only');
    }
  });

  it('gracefully falls back if upstream returns non-OK or malformed JSON', async () => {
    const failingFetch = vi.fn(async () => new Response('Upstream unavailable', { status: 503 }));
    const res = await processGuideTurn(
      {
        conversation: [],
        latestUserText: 'Direct honest disagreements help teams move cleanly.',
        mbtiResult: null,
        uncoveredTopics: ['growth_drain'],
        currentTopic: 'disagreement',
      },
      { GEMINI_API_KEY: 'server-key-only' },
      failingFetch as unknown as typeof fetch
    );

    expect(res).toEqual({ fallback: true, reason: 'upstream_error' });
  });

  it('supports quote normalization & rejects short or absent snippets', () => {
    const msgs = ['I’d rather hear calm honesty than “polite hesitation” every single time.'];
    expect(isQuoteGrounded("I'd rather hear calm honesty", msgs)).toBe(
      "I'd rather hear calm honesty"
    );
    expect(isQuoteGrounded('never appears anywhere', msgs)).toBeNull();
    expect(isQuoteGrounded('hi', msgs)).toBeNull();
  });

  it('extracts JSON cleanly from Interaction outputs/steps and rejects invalid JSON payloads', () => {
    expect(
      extractTextFromGeminiInteraction({
        steps: [
          { type: 'thought', summary: 'thinking' },
          { type: 'model_output', content: [{ type: 'text', text: '{"reply":"hi"}' }] },
        ],
      })
    ).toBe('{"reply":"hi"}');
    expect(sanitizeLlmGuidePayload('not-json', ['hello world'], ['values'], 'values')).toBeNull();
  });
});
