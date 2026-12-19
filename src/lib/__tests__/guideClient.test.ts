import { describe, expect, it, vi } from 'vitest';
import { GUIDE_TIMEOUT_MS, requestGuideTurnWithFallback } from '@/lib/guideClient';

const baseInput = {
  userText: 'I value friends who can disagree calmly without turning quiet for days.',
  currentTopic: 'disagreement' as const,
  coveredTopics: ['values'],
  usedDeepFollowUpTopics: [],
  exchangeCount: 2,
  mbtiResult: null,
  crossCheckedDims: [],
  resolvingCrossCheckDim: null,
  emittedStanceIds: [],
  conversation: [
    {
      sender: 'user' as const,
      text: 'I value friends who can disagree calmly without turning quiet for days.',
      topic: 'disagreement',
    },
  ],
};

describe('Guide client with 4s timeout & offline fallback', () => {
  it('uses a 4000ms abort timeout constant by default', () => {
    expect(GUIDE_TIMEOUT_MS).toBe(4000);
  });

  it('falls back seamlessly to scripted guide when server responds fallback: true', async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ fallback: true, reason: 'no_api_key' }), { status: 200 })
    );

    const res = await requestGuideTurnWithFallback(baseInput, {
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    expect(res.source).toBe('fallback');
    expect(res.crisisTriggered).toBe(false);
    expect(res.extractedInsights).toHaveLength(1);
    expect(res.extractedInsights[0].quote).toContain('disagree calmly');
  });

  it('aborts and falls back smoothly when upstream exceeds timeout', async () => {
    const slowFetch = vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('The operation was aborted.', 'AbortError'));
          });
        })
    );

    const res = await requestGuideTurnWithFallback(baseInput, {
      fetchImpl: slowFetch as unknown as typeof fetch,
      timeoutMs: 35,
    });

    expect(slowFetch).toHaveBeenCalledTimes(1);
    expect(res.source).toBe('fallback');
    expect(res.guideReply.length).toBeGreaterThan(20);
  });

  it('falls back cleanly on HTTP 500 or network error with zero uncaught errors', async () => {
    const errorFetch = vi.fn(async () => {
      throw new Error('offline');
    });

    const res = await requestGuideTurnWithFallback(baseInput, {
      fetchImpl: errorFetch as unknown as typeof fetch,
    });

    expect(res.source).toBe('fallback');
    expect(res.extractedInsights[0]?.visibility).toBe('matching_only');
  });

  it('uses grounded LLM payload when /api/guide succeeds and keeps stance card interleaving active', async () => {
    const liveFetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          fallback: false,
          crisisTriggered: false,
          reply:
            'Calm directness builds durable trust for you. What helps repair things after a sharp disagreement?',
          nextTopic: 'growth_drain',
          extractedInsights: [
            {
              id: 'ins-llm-1',
              theme: 'Disagreement',
              interpretation: 'Values calm, direct disagreement over silent withdrawal',
              quote: 'disagree calmly without turning quiet for days',
              userConfirmed: false,
              visibility: 'quotable', // client must enforce matching_only default
            },
          ],
          provider: 'gemini',
        }),
        { status: 200 }
      )
    );

    const res = await requestGuideTurnWithFallback(baseInput, {
      fetchImpl: liveFetch as unknown as typeof fetch,
    });

    expect(res.source).toBe('api');
    expect(res.nextTopic).toBe('growth_drain');
    expect(res.extractedInsights).toHaveLength(1);
    expect(res.extractedInsights[0].visibility).toBe('matching_only');
    expect(res.emitStanceCard).toBeTruthy();
    expect(res.reflectionOnly).toBe('Calm directness builds durable trust for you.');
  });

  it('handles crisis signal immediately offline without sending user text over network', async () => {
    const fetchSpy = vi.fn();
    const res = await requestGuideTurnWithFallback(
      {
        ...baseInput,
        userText: 'I want to hurt myself tonight.',
      },
      { fetchImpl: fetchSpy as unknown as typeof fetch }
    );

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(res.source).toBe('safety');
    expect(res.crisisTriggered).toBe(true);
    expect(res.extractedInsights).toEqual([]);
  });
});
