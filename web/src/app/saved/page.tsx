"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { MatchCard } from "@/components/match-card";
import { Card, CardContent } from "@/components/ui/card";

export default function SavedMatchesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [removingId, setRemovingId] = useState<string | null>(null);

  const { data: me, isLoading: meLoading, error: meError } = useQuery({
    queryKey: ["me"],
    queryFn: api.getMe,
    retry: false,
  });

  const { data: saved, isLoading, error } = useQuery({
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
    return (
      <div className="py-12 text-center text-[var(--text-secondary)]" aria-busy="true">
        Loading your saved matches...
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-6 text-[var(--danger)]">
        Could not load saved matches. Please try refreshing.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
          Saved matches
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] editorial-prose">
          People you wanted to keep close by, along with conversation starters and what shaped the match.
        </p>
      </header>

      {!saved || saved.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <Bookmark className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif-display text-2xl font-medium">No saved matches yet</h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
              When you save someone from a discovery card, they stay here so you can revisit their conversation starters anytime.
            </p>
            <div className="pt-2">
              <Link
                href="/discover"
                className="inline-flex items-center rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-medium text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
              >
                Go to Discover
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {saved.map((item, idx) => (
            <MatchCard
              key={item.matched_user_id}
              index={idx}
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
