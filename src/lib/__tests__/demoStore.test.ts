import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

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

  it('tracks Aarav across two discoveries and enforces the 2-use limit until reset', async () => {
    const { useDemoStore } = await import('@/lib/demoStore');
    useDemoStore.getState().selectPersona('aarav');

    const first = useDemoStore.getState().runDiscoverySession('all');
    expect(first?.insufficientEvidence).toBe(false);
    expect(first?.matches).toHaveLength(3);
    expect(useDemoStore.getState().discoveriesUsed).toBe(1);

    const second = useDemoStore.getState().runDiscoverySession('project');
    expect(second?.matches).toHaveLength(3);
    expect(useDemoStore.getState().discoveriesUsed).toBe(2);

    // 3rd call must NOT alter result or exceed cap
    const blocked = useDemoStore.getState().runDiscoverySession('study');
    expect(useDemoStore.getState().discoveriesUsed).toBe(2);
    expect(blocked).toEqual(second);

    // "Demo only: reset my account" restores to 1 fresh run cleanly
    useDemoStore.getState().resetDiscoveriesOnly();
    expect(useDemoStore.getState().discoveriesUsed).toBe(1);
    expect(useDemoStore.getState().discoveredResult?.matches).toHaveLength(3);
  });

  it('does NOT spend a discovery sun when Sam hits the insufficient-evidence safeguard, and upgrades cleanly when enriched', async () => {
    const { useDemoStore } = await import('@/lib/demoStore');
    useDemoStore.getState().selectPersona('sam');

    const blocked = useDemoStore.getState().runDiscoverySession('all');
    expect(blocked?.insufficientEvidence).toBe(true);
    expect(useDemoStore.getState().discoveriesUsed).toBe(0);

    const upgraded = useDemoStore.getState().enrichSamInSession({
      answeredCount: 10,
      interests: ['Civic climate resilience maps', 'Quiet botanical sketching'],
      goals: ['Co-build a small campus sustainability map with thoughtful engineers'],
      values: ['Unrushed attentive listening and calm integrity'],
      copingStyle: 'Steadies through a quiet outdoor walk before talking honestly.',
      communicationStyle: 'Thoughtful steady notes before calm tea catch-ups.',
      conflictStyle: 'Gentle curiosity first.',
      lookingFor: ['friend', 'project', 'study'],
      availabilityWindows: ['weekday afternoons', 'sunday afternoons'],
    });

    expect(upgraded?.insufficientEvidence).toBe(false);
    expect(upgraded?.matches).toHaveLength(3);
    expect(useDemoStore.getState().discoveriesUsed).toBe(1);
  });
});
