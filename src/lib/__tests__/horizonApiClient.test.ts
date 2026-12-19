import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import aaravBundle from '../../../public/demo-data/personas/aarav.json';
import samBundle from '../../../public/demo-data/personas/sam.json';
import {
  BackendWakingUpError,
  REQUEST_TIMEOUT_MS,
  clearPrecomputedBundleCache,
  fetchDiscoveryWithFallback,
  fetchWhatIfWithFallback,
  fetchWithTimeoutAndRetry,
} from '@/lib/horizonApiClient';
import { mapMatchResponseToDiscovery } from '@/lib/horizonMappers';
import { findStudentById } from '@/data/demoStudents';
import { useDemoStore } from '@/lib/demoStore';

describe('HORIZON Python API Client & Static Fallback', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    clearPrecomputedBundleCache();
    useDemoStore.getState().resetDemoAll();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it('aborts slow requests at 4000ms and retries quietly once before raising BackendWakingUpError', async () => {
    expect(REQUEST_TIMEOUT_MS).toBe(4000);
    vi.useFakeTimers();

    const fetchMock = vi.fn((_url: unknown, init?: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'));
        });
      });
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const promise = fetchWithTimeoutAndRetry('/v1/match', { method: 'POST', body: '{}' });
    const expectation = expect(promise).rejects.toBeInstanceOf(BackendWakingUpError);

    await vi.advanceTimersByTimeAsync(4100);
    await vi.advanceTimersByTimeAsync(4100);

    await expectation;
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('serves verified precomputed Python bundles cleanly when backend is OFF', async () => {
    const aarav = findStudentById('aarav')!;
    const sam = findStudentById('sam')!;

    globalThis.fetch = vi.fn(async (url: RequestInfo | URL) => {
      const target = String(url);
      if (target === '/demo-data/personas/aarav.json') {
        return new Response(JSON.stringify(aaravBundle), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (target === '/demo-data/personas/sam.json') {
        return new Response(JSON.stringify(samBundle), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`Unexpected live fetch during offline test: ${target}`);
    }) as unknown as typeof fetch;

    const aaravOutcome = await fetchDiscoveryWithFallback(aarav, 'all', false);
    expect(aaravOutcome.source).toBe('precomputed');
    expect(aaravOutcome.response.engineLabel).toBe('Python rule-based signal engine v1');
    const aaravUi = mapMatchResponseToDiscovery(aaravOutcome.response);
    expect(aaravUi.insufficientEvidence).toBe(false);
    expect(aaravUi.matches).toHaveLength(3);

    const samOutcome = await fetchDiscoveryWithFallback(sam, 'all', false);
    expect(samOutcome.source).toBe('precomputed');
    expect(samOutcome.response.insufficientEvidence).toBe(true);
    expect(samOutcome.response.matches).toHaveLength(0);

    const whatIfOutcome = await fetchWhatIfWithFallback(
      aarav,
      { copingStyle: 'Talks stress through out loud', clearStressCommInsights: true },
      'all',
      'cope-talk'
    );
    expect(whatIfOutcome.source).toBe('precomputed');
    expect(whatIfOutcome.response.diffs.length).toBeGreaterThanOrEqual(3);
  });

  it('tracks session-only rule confirmation/rejection telemetry cleanly in demoStore', () => {
    const store = useDemoStore.getState();
    store.recordRuleFeedback('comm:direct:01', 'communication', true);
    store.recordRuleFeedback('comm:direct:01', 'communication', true);
    store.recordRuleFeedback('coping:distraction:01', 'coping', false);

    const stats = useDemoStore.getState().ruleFeedback;
    expect(stats['comm:direct:01']).toEqual({
      ruleId: 'comm:direct:01',
      dimension: 'communication',
      confirmed: 2,
      rejected: 0,
    });
    expect(stats['coping:distraction:01']).toEqual({
      ruleId: 'coping:distraction:01',
      dimension: 'coping',
      confirmed: 0,
      rejected: 1,
    });

    useDemoStore.getState().resetDemoAll();
    expect(useDemoStore.getState().ruleFeedback).toEqual({});
  });
});
