"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api";
import { BrandMark } from "@/components/brand-mark";
import { MatchCard } from "@/components/match-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BrandLoadingScreen } from "@/components/ui/skeleton";

export default function SavedMatchesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [removingId, setRemovingId] = useState<string | null>(null);

  const { data: me, isLoading: meLoading, error: meError } = useQuery({
    queryKey: ["me"],
    queryFn: api.getMe,
    retry: false,
  });

  const { data: saved, isLoading, error, refetch } = useQuery({
    queryKey: ["saved-matches"],
    queryFn: api.getSavedMatches,
    enabled: Boolean(me),
  });

  useEffect(() => {
    if (meError && (meError as ApiError).status === 401) {
      router.push("/auth");
    }
  }, [meError, router]);

  async function handleUnsave(matchedUserId: string) {
    setRemovingId(matchedUserId);
    try {
      await api.removeSavedMatch(matchedUserId);
      await queryClient.invalidateQueries({ queryKey: ["saved-matches"] });
      await queryClient.invalidateQueries({ queryKey: ["discover-latest"] });
    } finally {
      setRemovingId(null);
    }
  }

  if (meLoading || isLoading) {
    return <BrandLoadingScreen label="Loading saved introductions" cards={2} />;
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-[20px] border border-[var(--danger)]/35 bg-[var(--danger-soft)] p-6 space-y-3"
      >
        <p className="text-sm font-semibold text-[var(--danger)]">
          Could not load saved matches right now.
        </p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
          Saved matches
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] editorial-prose">
          People you wanted to keep close by, along with conversation starters and what shaped the match.
        </p>
      </header>

      {!saved || saved.length === 0 ? (
        <Card>
          <CardContent className="p-8 sm:p-10 text-center space-y-4">
            <div className="flex justify-center">
              <BrandMark size="md" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              No saved matches yet
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
              When you bookmark an introduction from Discover, it stays here so you can revisit conversation starters anytime.
            </p>
            <div className="pt-2">
              <Link
                href="/discover"
                className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)] interactive-press"
              >
                Go to Discover
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-5">
          {saved.map((item, idx) => (
            <MatchCard
              key={item.matched_user_id}
              index={idx}
              defaultExpanded={idx === 0}
              isSaved={true}
              saving={removingId === item.matched_user_id}
              onToggleSave={() => handleUnsave(item.matched_user_id)}
              match={{
                matched_user_id: item.matched_user_id,
                display_name: item.display_name,
                campus: item.campus,
                department: item.department,
                recommendation_status: "recommended",
                how_much_we_know: item.how_much_we_know,
                is_saved: true,
                card: item.card,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
