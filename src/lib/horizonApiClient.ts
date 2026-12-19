import type { components } from '@/types/api.generated';
import type { LookingForMode, StudentProfile } from '@/types/horizon';

export type ApiAnalyzeRequest = components['schemas']['AnalyzeRequest'];
export type ApiAnalyzeResponse = components['schemas']['AnalyzeResponse'];
export type ApiMatchRequest = components['schemas']['MatchRequest'];
export type ApiMatchResponse = components['schemas']['MatchResponse'];
export type ApiPublicMatchResult = components['schemas']['PublicMatchResult'];
export type ApiPublicStageDiagnostics = components['schemas']['PublicStageDiagnostics'];
export type ApiSignal = components['schemas']['Signal'];
export type ApiSignalOverride = components['schemas']['SignalOverride'];
export type ApiWhatIfModifications = components['schemas']['WhatIfModifications'];
export type ApiWhatIfResponse = components['schemas']['WhatIfResponse'];
export type ApiStudentProfile = components['schemas']['StudentProfile-Input'];

export interface PrecomputedPersonaBundle {
  version: string;
  engineLabel: string;
  personaId: string;
  analysis: ApiAnalyzeResponse;
  matchByMode: Record<string, ApiMatchResponse>;
  whatIfShifts: Record<string, ApiWhatIfResponse>;
}

export interface DiscoveryFetchOutcome {
  response: ApiMatchResponse;
  source: 'live-api' | 'precomputed';
  wakingFallbackUsed: boolean;
}

export interface WhatIfFetchOutcome {
  response: ApiWhatIfResponse;
  source: 'live-api' | 'precomputed';
}

export const REQUEST_TIMEOUT_MS = 4000;
export const SEEDED_PERSONA_IDS = new Set(['aarav', 'meera', 'kabir', 'zoya', 'rohan', 'sam']);

const precomputedCache = new Map<string, PrecomputedPersonaBundle>();

export class BackendWakingUpError extends Error {
  constructor(message = 'Analysis service is waking up.') {
    super(message);
    this.name = 'BackendWakingUpError';
  }
}

export function getApiBaseUrl(): string {
  const envUrl = import.meta.env?.VITE_API_URL;
  return typeof envUrl === 'string' ? envUrl.trim().replace(/\/$/, '') : '';
}

export function clearPrecomputedBundleCache(): void {
  precomputedCache.clear();
}

async function fetchOnceWithTimeout<T>(url: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
    });
    if (!res.ok) {
      if (res.status >= 500 || res.status === 429 || res.status === 408) {
        throw new BackendWakingUpError();
      }
      throw new BackendWakingUpError('Could not complete analysis right now.');
    }
    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof BackendWakingUpError) throw err;
    throw new BackendWakingUpError();
  } finally {
    globalThis.clearTimeout(timer);
  }
}

/**
 * Performs 4s bounded request + 1 quiet retry before throwing BackendWakingUpError.
 */
export async function fetchWithTimeoutAndRetry<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const base = getApiBaseUrl();
  const url = `${base}${path}`;

  try {
    return await fetchOnceWithTimeout<T>(url, init);
  } catch {
    // 1 quiet automatic retry
    return await fetchOnceWithTimeout<T>(url, init);
  }
}

export async function loadPrecomputedPersonaBundle(
  personaId: string
): Promise<PrecomputedPersonaBundle> {
  const cached = precomputedCache.get(personaId);
  if (cached) return cached;

  const res = await fetch(`/demo-data/personas/${encodeURIComponent(personaId)}.json`);
  if (!res.ok) {
    throw new BackendWakingUpError('Precomputed persona snapshot missing.');
  }
  const bundle = (await res.json()) as PrecomputedPersonaBundle;
  precomputedCache.set(personaId, bundle);
  return bundle;
}

function toApiProfile(student: StudentProfile): ApiStudentProfile {
  return student as unknown as ApiStudentProfile;
}

export async function fetchAnalyzeSignalsWithFallback(
  profile: StudentProfile,
  extraText?: string
): Promise<{ analysis: ApiAnalyzeResponse; source: 'live-api' | 'precomputed' }> {
  const base = getApiBaseUrl();
  const isSeededClean = SEEDED_PERSONA_IDS.has(profile.id) && !extraText?.trim();

  if (!base && isSeededClean) {
    const bundle = await loadPrecomputedPersonaBundle(profile.id);
    return { analysis: bundle.analysis, source: 'precomputed' };
  }

  try {
    const analysis = await fetchWithTimeoutAndRetry<ApiAnalyzeResponse>('/v1/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        extraText?.trim()
          ? {
              profile: toApiProfile(profile),
              textAnswers: [{ answerId: `guide-live-${Date.now()}`, text: extraText.trim() }],
            }
          : { profile: toApiProfile(profile) }
      ),
    });
    return { analysis, source: 'live-api' };
  } catch (err) {
    if (isSeededClean) {
      const bundle = await loadPrecomputedPersonaBundle(profile.id);
      return { analysis: bundle.analysis, source: 'precomputed' };
    }
    throw err;
  }
}

export async function fetchDiscoveryWithFallback(
  anchor: StudentProfile,
  mode: LookingForMode | 'all',
  hasOverrides: boolean,
  singlePresetKey?: string | null
): Promise<DiscoveryFetchOutcome> {
  const base = getApiBaseUrl();
  const isSeeded = SEEDED_PERSONA_IDS.has(anchor.id);

  if (!base && isSeeded) {
    const bundle = await loadPrecomputedPersonaBundle(anchor.id);
    if (!hasOverrides && bundle.matchByMode[mode]) {
      return {
        response: bundle.matchByMode[mode],
        source: 'precomputed',
        wakingFallbackUsed: false,
      };
    }
    if (singlePresetKey && bundle.whatIfShifts[singlePresetKey] && mode === 'all') {
      return {
        response: bundle.whatIfShifts[singlePresetKey].result,
        source: 'precomputed',
        wakingFallbackUsed: false,
      };
    }
  }

  try {
    const response = await fetchWithTimeoutAndRetry<ApiMatchResponse>('/v1/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        anchor: toApiProfile(anchor),
        requestedMode: mode,
      } satisfies ApiMatchRequest),
    });
    return {
      response,
      source: 'live-api',
      wakingFallbackUsed: false,
    };
  } catch (err) {
    if (isSeeded && !hasOverrides) {
      const bundle = await loadPrecomputedPersonaBundle(anchor.id);
      if (bundle.matchByMode[mode]) {
        return {
          response: bundle.matchByMode[mode],
          source: 'precomputed',
          wakingFallbackUsed: true,
        };
      }
    }
    throw err;
  }
}

export async function fetchWhatIfWithFallback(
  anchor: StudentProfile,
  modifications: ApiWhatIfModifications,
  mode: LookingForMode | 'all',
  singlePresetKey?: string | null
): Promise<WhatIfFetchOutcome> {
  const base = getApiBaseUrl();
  const isSeeded = SEEDED_PERSONA_IDS.has(anchor.id);

  if (!base && isSeeded && singlePresetKey && mode === 'all') {
    const bundle = await loadPrecomputedPersonaBundle(anchor.id);
    const preset = bundle.whatIfShifts[singlePresetKey];
    if (preset) {
      return { response: preset, source: 'precomputed' };
    }
  }

  try {
    const response = await fetchWithTimeoutAndRetry<ApiWhatIfResponse>('/v1/whatif', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        anchor: toApiProfile(anchor),
        modifications,
        requestedMode: mode,
      }),
    });
    return { response, source: 'live-api' };
  } catch (err) {
    if (isSeeded && singlePresetKey && mode === 'all') {
      const bundle = await loadPrecomputedPersonaBundle(anchor.id);
      const preset = bundle.whatIfShifts[singlePresetKey];
      if (preset) {
        return { response: preset, source: 'precomputed' };
      }
    }
    throw err;
  }
}
