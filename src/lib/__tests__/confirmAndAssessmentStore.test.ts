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

describe('ConfirmDialog Store', () => {
  it('resolves true on confirm, false on cancel, and safely supersedes pending requests', async () => {
    const { requestConfirm, useConfirmStore } = await import('@/lib/confirmStore');

    const p1 = requestConfirm({
      title: 'Run Horizon discovery?',
      consequence: 'This uses 1 of your 2 discoveries.',
      confirmLabel: 'Hold to discover',
      holdToConfirm: true,
    });
    expect(useConfirmStore.getState().open).toBe(true);
    expect(useConfirmStore.getState().options?.holdToConfirm).toBe(true);

    // Superseding resolves first cleanly as false
    const p2 = requestConfirm({
      title: 'Leave assessment?',
      consequence: 'Your progress will be lost.',
      confirmLabel: 'Leave',
      cancelLabel: 'Stay',
    });
    expect(await p1).toBe(false);

    useConfirmStore.getState().resolveConfirm(true);
    expect(await p2).toBe(true);
    expect(useConfirmStore.getState().open).toBe(false);
  });
});

describe('Extended 3-Act Assessment State in Demo Store', () => {
  beforeEach(async () => {
    storageMap.clear();
    const { useDemoStore } = await import('@/lib/demoStore');
    useDemoStore.getState().resetDemoAll();
  });

  it('tracks MBTI mode, It-depends notes, disputed axes, Guide insights/stances, and resetAssessment cleanly', async () => {
    const { useDemoStore } = await import('@/lib/demoStore');
    const store = useDemoStore.getState();

    store.setMbtiMode('full');
    store.recordMbtiAnswer({
      questionId: 'q-ei-1',
      dimension: 'EI',
      direction: 1,
      choiceIndex: 2,
      isDepends: true,
      dependsNote: 'Depends on whether I already know someone in the group.',
    });
    store.toggleMbtiDispute('JP');

    expect(useDemoStore.getState().assessment.dirtyInProgress).toBe(true);
    expect(useDemoStore.getState().assessment.mbti.mode).toBe('full');
    expect(useDemoStore.getState().assessment.mbti.answers['q-ei-1'].dependsNote).toContain('know someone');
    expect(useDemoStore.getState().assessment.mbti.disputedDimensions).toEqual(['JP']);

    store.upsertInsight({
      id: 'ins-1',
      theme: 'Values',
      interpretation: 'Prioritizes candor even when awkward',
      quote: 'I would rather tell a friend gently than vanish.',
      userConfirmed: false,
      visibility: 'matching_only',
    });
    store.updateInsight('ins-1', { visibility: 'quotable', userConfirmed: true });

    store.upsertStance({
      statementId: 'st-1',
      statement: 'Honesty matters more than keeping the peace.',
      position: 'agree',
      reasoning: 'Surface peace turns into quiet resentment later.',
      visibility: 'matching_only',
    });

    expect(useDemoStore.getState().assessment.guide.insights[0].visibility).toBe('quotable');
    expect(useDemoStore.getState().assessment.guide.stances[0].position).toBe('agree');

    useDemoStore.getState().resetAssessment();
    expect(useDemoStore.getState().assessment.dirtyInProgress).toBe(false);
    expect(useDemoStore.getState().assessment.guide.insights).toHaveLength(0);
    expect(useDemoStore.getState().assessment.mbti.disputedDimensions).toEqual([]);
  });
});
