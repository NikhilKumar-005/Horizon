"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarClock, Compass, Lock } from "lucide-react";
import { api, ApiError, type MatchingMode } from "@/lib/api";
import { BrandMark } from "@/components/brand-mark";
import { MatchCard } from "@/components/match-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { BrandLoadingScreen } from "@/components/ui/skeleton";

const MODE_META: Record<MatchingMode, { label: string; description: string }> = {
  friendship: {
    label: "Friend",
    description: "Peers to talk openly with or spend unhurried campus time together.",
  },
  study_partner: {
    label: "Study partner",
    description: "Focused study companions with aligned schedules and pacing.",
  },
  project_collaborator: {
    label: "Project collaborator",
    description: "Partners whose technical or design strengths balance yours.",
  },
  creative_partner: {
    label: "Creative partner",
    description: "Peers for music, writing, design, or experimental studio work.",
  },
  professional_networking: {
    label: "Peer mentorship",
    description: "Thoughtful conversations around craft, ethics, and career paths.",
  },
};

function formatUnlockDate(iso?: string | null): string {
  if (!iso) return "1 year after your second discovery";
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function DiscoverPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedMode, setSelectedMode] = useState<MatchingMode | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data: me, isLoading: meLoading, error: meError } = useQuery({
    queryKey: ["me"],
    queryFn: api.getMe,
    retry: false,
  });

  const { data: latest, isLoading: latestLoading, error: latestError, refetch } = useQuery({
    queryKey: ["discover-latest"],
    queryFn: api.getLatestDiscovery,
    enabled: Boolean(me),
  });

  useEffect(() => {
    if (meError && (meError as ApiError).status === 401) {
      router.push("/auth");
    }
  }, [meError, router]);

  useEffect(() => {
    if (me && !selectedMode && me.active_matching_modes.length > 0) {
      setSelectedMode(me.active_matching_modes[0]);
    }
  }, [me, selectedMode]);

  async function handleRunDiscovery() {
    if (!selectedMode) return;
    setActionError(null);
    setRunning(true);
    try {
      const result = await api.discover(selectedMode, true);
      queryClient.setQueryData(["discover-latest"], result);
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      setConfirmOpen(false);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not complete discovery.");
      setConfirmOpen(false);
    } finally {
      setRunning(false);
    }
  }

  async function handleToggleSave(
    matchedUserId: string,
    isSaved: boolean,
    mode: MatchingMode,
    runId?: string | null
  ) {
    setSavingId(matchedUserId);
    try {
      if (isSaved) {
        await api.removeSavedMatch(matchedUserId);
      } else {
        await api.saveMatch(matchedUserId, mode, runId);
      }
      await queryClient.invalidateQueries({ queryKey: ["discover-latest"] });
      await queryClient.invalidateQueries({ queryKey: ["saved-matches"] });
    } finally {
      setSavingId(null);
    }
  }

  if (meLoading || latestLoading) {
    return <BrandLoadingScreen label="Loading your campus discoveries" cards={2} />;
  }

  if (!me) return null;

  if (latestError) {
    return (
      <div
        role="alert"
        className="rounded-[20px] border border-[var(--danger)]/35 bg-[var(--danger-soft)] p-6 space-y-3"
      >
        <p className="text-sm font-semibold text-[var(--danger)]">
          Could not load your latest discovery run right now.
        </p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const quota = latest?.discovery_status ?? me.discovery_status;
  const activeModes = me.active_matching_modes;

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant={quota.is_locked ? "caution" : "accent"}>
              {quota.runs_used} of {quota.max_runs} discoveries used
            </Badge>
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Horizon University
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
            Discover compatible peers
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] editorial-prose">
            Each student gets two discovery moments per year, returning up to three grounded introductions.
          </p>
        </div>
      </header>

      {!me.onboarding_complete ? (
        <Card>
          <CardContent className="p-6 sm:p-8 space-y-4">
            <div className="flex items-start gap-3.5">
              <BrandMark size="sm" className="mt-1" />
              <div className="space-y-2">
                <h2 className="font-display text-2xl font-semibold">
                  Finish your required reflection first
                </h2>
                <p className="text-sm text-[var(--text-secondary)] editorial-prose">
                  {me.completion_message}
                </p>
              </div>
            </div>
            <div>
              <Link
                href="/onboarding"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)] interactive-press"
              >
                <span>Continue onboarding</span>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : quota.is_locked ? (
        <Card className="border-[var(--status-caution)]/35 bg-[var(--status-caution-soft)]/50">
          <CardContent className="p-6 sm:p-7 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--status-caution)]">
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>2 of 2 discoveries used — discovery paused</span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              Your next discovery opens on {formatUnlockDate(quota.unlock_at)}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] editorial-prose">
              HORIZON limits discovery to two intentional runs per year so introductions receive genuine attention. Your previous cards remain accessible below, and bookmarked introductions stay in{" "}
              <Link
                href="/saved"
                className="inline-flex min-h-[28px] items-center underline font-semibold text-[var(--accent-ink)]"
              >
                Saved Matches
              </Link>
              .
            </p>
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] pt-1 tabular-nums">
              <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Unlock date: {formatUnlockDate(quota.unlock_at)}</span>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-6 sm:p-7 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                What are you looking for right now?
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Showing modes you opted into. Running discovery uses 1 of your{" "}
                <span className="tabular-nums font-medium">{quota.runs_remaining}</span> remaining{" "}
                {quota.runs_remaining === 1 ? "opportunity" : "opportunities"}.
              </p>
            </div>

            {actionError && (
              <div
                role="alert"
                className="rounded-[10px] border border-[var(--danger)]/35 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]"
              >
                {actionError}
              </div>
            )}

            <fieldset className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <legend className="visually-hidden">Select discovery mode</legend>
              {activeModes.map((mode) => {
                const meta = MODE_META[mode];
                const active = selectedMode === mode;
                return (
                  <label
                    key={mode}
                    className={`rounded-[12px] border p-4 cursor-pointer transition-[background-color,border-color] duration-150 ${
                      active
                        ? "border-[var(--accent-ink)] bg-[var(--accent-soft)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="discovery_mode"
                        value={mode}
                        checked={active}
                        onChange={() => setSelectedMode(mode)}
                        className="relative h-6 w-6 shrink-0 appearance-none rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] checked:border-[var(--accent-ink)] checked:border-[7px] transition-[border-width,border-color] duration-150 cursor-pointer"
                      />
                      <span className="font-semibold text-sm text-[var(--text-primary)]">
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1.5 pl-6">
                      {meta.description}
                    </p>
                  </label>
                );
              })}
            </fieldset>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--border-subtle)]">
              <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
                {quota.runs_used} of {quota.max_runs} discoveries used
              </span>
              <Button
                onClick={() => setConfirmOpen(true)}
                disabled={!selectedMode || running}
                size="lg"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Find my top matches</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Saved / latest discovery cards */}
      {latest && latest.run_id && (
        <section aria-labelledby="latest-matches-heading" className="space-y-5">
          <div className="space-y-1">
            <h2
              id="latest-matches-heading"
              className="font-display text-2xl font-semibold text-[var(--text-primary)]"
            >
              Your discovery cards
            </h2>
            {latest.mode && (
              <p className="text-sm text-[var(--text-secondary)]">
                Saved from your{" "}
                <strong className="font-semibold text-[var(--text-primary)]">
                  {MODE_META[latest.mode]?.label ?? latest.mode}
                </strong>{" "}
                discovery. Reopening this page never spends an extra discovery.
              </p>
            )}
          </div>

          {latest.matches.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center space-y-4">
                <div className="flex justify-center">
                  <BrandMark size="md" />
                </div>
                <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  No qualifying matches found in this run
                </h3>
                <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                  {latest.empty_reason ||
                    "Few students matched both this mode and your campus constraints. Adding more values or adjusting interaction preferences helps broaden thoughtful fits."}
                </p>
                <div className="pt-1">
                  <Link
                    href="/profile"
                    className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Refine profile preferences
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-5">
              {latest.matches.map((match, idx) => (
                <MatchCard
                  key={match.matched_user_id}
                  match={match}
                  index={idx}
                  defaultExpanded={!quota.is_locked && idx === 0}
                  isSaved={match.is_saved}
                  saving={savingId === match.matched_user_id}
                  onToggleSave={() =>
                    handleToggleSave(
                      match.matched_user_id,
                      match.is_saved,
                      (latest.mode ?? "friendship") as MatchingMode,
                      latest.run_id
                    )
                  }
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Confirmation dialog before spending a discovery */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogTitle>Use 1 of your 2 discoveries?</DialogTitle>
          <DialogDescription>
            You have used <span className="tabular-nums font-semibold">{quota.runs_used}</span> of{" "}
            <span className="tabular-nums font-semibold">{quota.max_runs}</span> discovery opportunities.
            Confirming will generate up to 3 saved match cards for{" "}
            <strong>{selectedMode ? MODE_META[selectedMode].label : ""}</strong>. After both discoveries are used, discovery locks for 1 year.
          </DialogDescription>
          <div className="flex justify-end gap-3 pt-6">
            <Button variant="ghost" onClick={() => setConfirmOpen(false)} disabled={running}>
              Cancel
            </Button>
            <Button onClick={handleRunDiscovery} disabled={running}>
              {running ? "Discovering..." : "Confirm & reveal matches"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
