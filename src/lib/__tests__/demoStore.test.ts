import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { DiscoveryEvaluationResult } from '@/types/horizon';

const storageMap = new Map<string, string>();
const mockSessionStorage: Storage = {
  get length() {
    return storageMap.size;
  },
  clear() {
    storageMap.clear();
  },
  getItem(key: string) {
    return storageMap.has(key) ? storageMap.get(key)! : null;
  },
  key(index: number) {
    return Array.from(storageMap.keys())[index] ?? null;
  },
  removeItem(key: string) {
    storageMap.delete(key);
  },
  setItem(key: string, value: string) {
    storageMap.set(key, value);
  },
};

function makeDiscovery(insufficientEvidence: boolean): DiscoveryEvaluationResult {
  return {
    insufficientEvidence,
    userConfidenceTier: insufficientEvidence ? 'Emerging' : 'Strong',
    missingPrompts: insufficientEvidence ? ['Share one story about handling stress'] : [],
    matches: [],
    evaluatedCount: 25,
  };
}

beforeAll(() => {
  Object.defineProperty(globalThis, 'sessionStorage', {
    value: mockSessionStorage,
    configurable: true,
    writable: true,
  });
});

describe('Demo Session Store (sessionStorage isolation & 2-discovery cap)', () => {
  beforeEach(async () => {
    storageMap.clear();
    const { useDemoStore } = await import('@/lib/demoStore');
    useDemoStore.getState().resetDemoAll();
  });

  it('tracks Aarav across two API discovery runs and enforces the 2-use cap until reset', async () => {
    const { useDemoStore } = await import('@/lib/demoStore');
    useDemoStore.getState().selectPersona('aarav');

    const ready = makeDiscovery(false);
    useDemoStore.getState().applyApiDiscoveryResult(ready, true);
    expect(useDemoStore.getState().discoveriesUsed).toBe(1);

    useDemoStore.getState().applyApiDiscoveryResult(ready, true);
    expect(useDemoStore.getState().discoveriesUsed).toBe(2);

    // 3rd call must NOT exceed the 2-discovery cap
    useDemoStore.getState().applyApiDiscoveryResult(ready, true);
    expect(useDemoStore.getState().discoveriesUsed).toBe(2);

    // "Demo only: reset my account" clears discovery state so UI re-fetches cleanly
    useDemoStore.getState().resetDiscoveriesOnly();
    expect(useDemoStore.getState().discoveriesUsed).toBe(0);
    expect(useDemoStore.getState().discoveredResult).toBeNull();
  });

  it('does NOT spend a discovery sun on insufficient-evidence results, and spends one once enriched', async () => {
    const { useDemoStore } = await import('@/lib/demoStore');
    useDemoStore.getState().selectPersona('sam');

    useDemoStore.getState().applyApiDiscoveryResult(makeDiscovery(true), true);
    expect(useDemoStore.getState().discoveredResult?.insufficientEvidence).toBe(true);
    expect(useDemoStore.getState().discoveriesUsed).toBe(0);

    useDemoStore.getState().applyApiDiscoveryResult(makeDiscovery(false), true);
    expect(useDemoStore.getState().discoveredResult?.insufficientEvidence).toBe(false);
    expect(useDemoStore.getState().discoveriesUsed).toBe(1);
  });
});
