"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarClock, Compass, Lock, Sparkles } from "lucide-react";
import { api, ApiError, type MatchingMode } from "@/lib/api";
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

const MODE_META: Record<MatchingMode, { label: string; description: string }> = {
  friendship: {
    label: "Friend",
    description: "People to talk deeply with or spend unhurried campus time together.",
  },
  study_partner: {
    label: "Study partner",
    description: "Focused study companions with aligned schedules and study rhythms.",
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

  const { data: latest, isLoading: latestLoading } = useQuery({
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

  async function handleToggleSave(matchedUserId: string, isSaved: boolean, mode: MatchingMode, runId?: string | null) {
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
    return (
      <div className="py-12 text-center text-[var(--text-secondary)]" aria-busy="true">
        Loading your discovery space...
      </div>
    );
  }

  if (!me) return null;

  const quota = latest?.discovery_status ?? me.discovery_status;
  const activeModes = me.active_matching_modes;

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant={quota.is_locked ? "caution" : "accent"}>
              {quota.runs_used} of {quota.max_runs} discoveries used
            </Badge>
            <span className="text-xs text-[var(--text-muted)]">Horizon University</span>
          </div>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
            Discover compatible peers
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] editorial-prose">
            Each student gets two unhurried discovery moments per year, returning up to three grounded introductions.
          </p>
        </div>
      </header>

      {!me.onboarding_complete ? (
        <Card>
          <CardContent className="p-6 sm:p-8 space-y-4">
            <h2 className="font-serif-display text-2xl font-medium">
              Finish your required reflection first
            </h2>
            <p className="text-sm text-[var(--text-secondary)] editorial-prose">
              {me.completion_message}
            </p>
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-medium text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
            >
              <span>Continue onboarding</span>
            </Link>
          </CardContent>
        </Card>
      ) : quota.is_locked ? (
        <Card className="border-[var(--status-caution)]/40 bg-[var(--status-caution-soft)]/40">
          <CardContent className="p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2.5 text-[var(--status-caution)] font-medium">
              <Lock className="h-5 w-5" aria-hidden="true" />
              <span>2 of 2 discoveries used — discovery paused</span>
            </div>
            <h2 className="font-serif-display text-2xl font-medium text-[var(--text-primary)]">
              Your next discovery opens on {formatUnlockDate(quota.unlock_at)}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] editorial-prose">
              HORIZON limits discovery to two intentional runs per year so connections receive genuine attention. Your most recent matches remain below, and any matches you save stay in{" "}
              <Link href="/saved" className="underline font-medium text-[var(--accent)]">
                Saved Matches
              </Link>
              .
            </p>
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] pt-1">
              <CalendarClock className="h-4 w-4" aria-hidden="true" />
              <span>Unlock date: {formatUnlockDate(quota.unlock_at)}</span>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <h2 className="font-serif-display text-xl font-medium">
                What are you looking for right now?
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Showing modes you&apos;ve opted into on your profile. Running discovery will use 1 of your {quota.runs_remaining} remaining {quota.runs_remaining === 1 ? "opportunity" : "opportunities"}.
              </p>
            </div>

            {actionError && (
              <div
                role="alert"
                className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]"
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
                    className={`rounded-xl border p-4 cursor-pointer transition-colors ${
                      active
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]/60"
                        : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="discovery_mode"
                        value={mode}
                        checked={active}
                        onChange={() => setSelectedMode(mode)}
                      />
                      <span className="font-medium text-sm text-[var(--text-primary)]">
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

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <span className="text-xs text-[var(--text-muted)]">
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="latest-matches-heading" className="font-serif-display text-2xl font-medium flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                <span>Your discovery cards</span>
              </h2>
              {latest.mode && (
                <p className="text-sm text-[var(--text-secondary)]">
                  Saved from your{" "}
                  <strong className="font-medium text-[var(--text-primary)]">
                    {MODE_META[latest.mode]?.label ?? latest.mode}
                  </strong>{" "}
                  discovery — reopening this page never spends an extra discovery.
                </p>
              )}
            </div>
          </div>

          {latest.empty_reason && (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 px-4 py-3 text-sm text-[var(--text-secondary)]">
              {latest.empty_reason}
            </div>
          )}

          {latest.matches.length > 0 && (
            <div className="space-y-6">
              {latest.matches.map((match, idx) => (
                <MatchCard
                  key={match.matched_user_id}
                  match={match}
                  index={idx}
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
            You have used {quota.runs_used} of {quota.max_runs} discovery opportunities. Confirming will generate up to 3 saved match cards for{" "}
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
