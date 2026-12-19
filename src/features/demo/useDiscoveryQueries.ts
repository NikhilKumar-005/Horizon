import { useMutation, useQuery } from '@tanstack/react-query';
import {
  BackendWakingUpError,
  fetchAnalyzeSignalsWithFallback,
  fetchDiscoveryWithFallback,
  fetchWhatIfWithFallback,
  type ApiWhatIfModifications,
  type DiscoveryFetchOutcome,
  type WhatIfFetchOutcome,
} from '@/lib/horizonApiClient';
import { mapMatchResponseToDiscovery } from '@/lib/horizonMappers';
import type { DiscoveryEvaluationResult, LookingForMode, StudentProfile } from '@/types/horizon';

export function usePersonaSignalAnalysisQuery(profile: StudentProfile | null) {
  return useQuery({
    queryKey: ['horizon-analyze', profile?.id, profile?.answeredCount],
    enabled: Boolean(profile),
    queryFn: () => fetchAnalyzeSignalsWithFallback(profile!),
  });
}

export interface DiscoveryQueryResult {
  discovery: DiscoveryEvaluationResult;
  source: DiscoveryFetchOutcome['source'];
  wakingFallbackUsed: boolean;
}

export function useInitialDiscoveryQuery(
  anchor: StudentProfile | null,
  mode: LookingForMode | 'all',
  hasOverrides: boolean,
  singlePresetKey: string | null,
  enabled: boolean
) {
  return useQuery<DiscoveryQueryResult, Error>({
    queryKey: ['horizon-match', anchor?.id, mode, hasOverrides, singlePresetKey],
    enabled: Boolean(anchor) && enabled,
    queryFn: async () => {
      const outcome = await fetchDiscoveryWithFallback(
        anchor!,
        mode,
        hasOverrides,
        singlePresetKey
      );
      return {
        discovery: mapMatchResponseToDiscovery(outcome.response),
        source: outcome.source,
        wakingFallbackUsed: outcome.wakingFallbackUsed,
      };
    },
  });
}

export function useRunDiscoveryMutation() {
  return useMutation<
    DiscoveryQueryResult,
    Error,
    {
      anchor: StudentProfile;
      mode: LookingForMode | 'all';
      hasOverrides: boolean;
      singlePresetKey?: string | null;
    }
  >({
    mutationFn: async ({ anchor, mode, hasOverrides, singlePresetKey }) => {
      const outcome = await fetchDiscoveryWithFallback(anchor, mode, hasOverrides, singlePresetKey);
      return {
        discovery: mapMatchResponseToDiscovery(outcome.response),
        source: outcome.source,
        wakingFallbackUsed: outcome.wakingFallbackUsed,
      };
    },
  });
}

export function useWhatIfSimulationMutation() {
  return useMutation<
    WhatIfFetchOutcome & { discovery: DiscoveryEvaluationResult },
    Error,
    {
      anchor: StudentProfile;
      modifications: ApiWhatIfModifications;
      mode: LookingForMode | 'all';
      singlePresetKey?: string | null;
    }
  >({
    mutationFn: async ({ anchor, modifications, mode, singlePresetKey }) => {
      const outcome = await fetchWhatIfWithFallback(anchor, modifications, mode, singlePresetKey);
      return {
        ...outcome,
        discovery: mapMatchResponseToDiscovery(outcome.response.result),
      };
    },
  });
}

export function isWakingUpError(err: unknown): boolean {
  return err instanceof BackendWakingUpError;
}
