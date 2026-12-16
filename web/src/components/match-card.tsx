"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Bookmark, Check, Copy, Sparkles } from "lucide-react";
import type { UserFacingMatchCard } from "@/lib/api";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader } from "./ui/card";

interface MatchCardProps {
  match: UserFacingMatchCard;
  index?: number;
  isSaved: boolean;
  onToggleSave: () => void;
  saving?: boolean;
}

export function MatchCard({ match, index = 0, isSaved, onToggleSave, saving }: MatchCardProps) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const { card } = match;

  async function handleCopyStarter(text: string, idx: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      // Fallback ignored gracefully if clipboard unavailable
    }
  }

  const locationMeta = [match.campus, match.department].filter(Boolean).join(" · ");

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      aria-label={`Match card for ${match.display_name}`}
    >
      <Card className="overflow-hidden">
        <div className="h-1 w-full bg-[var(--accent)]/80" />
        <CardHeader className="border-b border-[var(--border-hairline)] pb-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={match.recommendation_status === "preliminary_match" ? "caution" : "warm"}>
                  {match.recommendation_status === "preliminary_match"
                    ? "Early glimpse"
                    : "Meaningful fit"}
                </Badge>
                {locationMeta && (
                  <span className="text-xs text-[var(--text-muted)]">{locationMeta}</span>
                )}
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
                {match.display_name}
              </h2>
              <p className="text-sm font-medium text-[var(--accent)]">{card.headline}</p>
              {card.target_headline && (
                <p className="text-sm text-[var(--text-secondary)] editorial-prose pt-1">
                  {card.target_headline}
                </p>
              )}
            </div>

            <Button
              variant={isSaved ? "secondary" : "outline"}
              size="sm"
              onClick={onToggleSave}
              disabled={saving}
              aria-pressed={isSaved}
              className="shrink-0 self-start"
            >
              <Bookmark className="h-4 w-4" aria-hidden="true" fill={isSaved ? "currentColor" : "none"} />
              <span>{isSaved ? "Saved" : "Save match"}</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {card.shared_ground && card.shared_ground.length > 0 && (
              <section className="rounded-xl bg-[var(--bg-subtle)]/70 p-4 border border-[var(--border-hairline)]">
                <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
                  Shared ground
                </h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                  {card.shared_ground.map((item: string, idx: number) => (
                    <li key={idx}>• {item}</li>
                  ))}
                </ul>
              </section>
            )}

            {card.aligned_perspectives && card.aligned_perspectives.length > 0 && (
              <section className="rounded-xl bg-[var(--bg-subtle)]/70 p-4 border border-[var(--border-hairline)]">
                <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
                  Aligned perspectives
                </h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                  {card.aligned_perspectives.map((item: string, idx: number) => (
                    <li key={idx}>• {item}</li>
                  ))}
                </ul>
              </section>
            )}

            {((card.complementary_dynamics && card.complementary_dynamics.length > 0) ||
              (card.differences_worth_exploring && card.differences_worth_exploring.length > 0)) && (
              <section className="rounded-xl bg-[var(--bg-subtle)]/70 p-4 border border-[var(--border-hairline)] md:col-span-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
                  Complementary dynamics &amp; differences worth exploring
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-[var(--text-secondary)]">
                  {card.complementary_dynamics && card.complementary_dynamics.length > 0 && (
                    <ul className="space-y-1.5">
                      {card.complementary_dynamics.map((item: string, idx: number) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  )}
                  {card.differences_worth_exploring && card.differences_worth_exploring.length > 0 && (
                    <ul className="space-y-1.5">
                      {card.differences_worth_exploring.map((item: string, idx: number) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            )}

            {card.practical_readiness && card.practical_readiness.length > 0 && (
              <section className="rounded-xl bg-[var(--bg-subtle)]/70 p-4 border border-[var(--border-hairline)] md:col-span-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
                  Practical readiness
                </h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                  {card.practical_readiness.map((item: string, idx: number) => (
                    <li key={idx}>• {item}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {card.shared_life_insight && (
            <blockquote className="rounded-xl border-l-4 border-[var(--accent)] bg-[var(--accent-soft)]/50 p-4">
              <p className="text-xs font-medium text-[var(--accent)] mb-1">
                A lesson they chose to share
              </p>
              <p className="font-serif-display text-lg italic text-[var(--text-primary)]">
                &ldquo;{card.shared_life_insight}&rdquo;
              </p>
            </blockquote>
          )}

          {card.conversation_starters && card.conversation_starters.length > 0 && (
            <section className="space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span>Conversation starters</span>
              </h3>
              <div className="space-y-2.5">
                {card.conversation_starters.map((starter: string, idx: number) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 px-4 py-3"
                  >
                    <p className="text-sm text-[var(--text-primary)]">&ldquo;{starter}&rdquo;</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopyStarter(starter, idx)}
                      aria-label={`Copy conversation starter ${idx + 1}`}
                      className="self-end sm:self-center shrink-0"
                    >
                      {copiedIdx === idx ? (
                        <>
                          <Check className="h-4 w-4 text-[var(--status-warm)]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </Button>
                  </div>
                ))}
              </div>
              <div aria-live="polite" className="visually-hidden">
                {copiedIdx !== null ? "Conversation starter copied to clipboard" : ""}
              </div>
            </section>
          )}

          <div className="border-t border-[var(--border-hairline)] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>
              <strong className="font-medium text-[var(--text-secondary)]">How much we know:</strong>{" "}
              {match.how_much_we_know}
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.article>
  );
}
