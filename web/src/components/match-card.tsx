"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Bookmark,
  Check,
  ChevronDown,
  Copy,
  MessageCircle,
  Quote,
} from "lucide-react";
import type { UserFacingMatchCard } from "@/lib/api";
import { deriveQualitativeFactors, extractTopReasons, getSafeInitials } from "@/lib/format";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { cn } from "@/lib/utils";

interface MatchCardProps {
  match: UserFacingMatchCard;
  index?: number;
  isSaved: boolean;
  onToggleSave: () => void;
  saving?: boolean;
  defaultExpanded?: boolean;
}

const STAGGER_DELAYS = [0, 0.055, 0.095];

export function MatchCard({
  match,
  index = 0,
  isSaved,
  onToggleSave,
  saving,
  defaultExpanded = false,
}: MatchCardProps) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(defaultExpanded);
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
  const initials = getSafeInitials(match.display_name);
  const topReasons = extractTopReasons(match, 3);
  const factors = deriveQualitativeFactors(match);
  const starters = card.conversation_starters ?? [];

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.24,
        delay: STAGGER_DELAYS[index] ?? 0,
        ease: [0.23, 1, 0.32, 1],
      }}
      aria-label={`Match card for ${match.display_name}`}
      className="min-w-0"
    >
      <Card className="overflow-hidden">
        {/* Top identity & fit header */}
        <div className="p-5 sm:p-7 border-b border-[var(--border-subtle)]">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] font-display text-base font-bold text-[var(--text-primary)]"
              >
                {initials}
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      match.recommendation_status === "preliminary_match" ? "caution" : "accent"
                    }
                  >
                    {match.recommendation_status === "preliminary_match"
                      ? "Early glimpse"
                      : "Meaningful fit"}
                  </Badge>
                  {locationMeta && (
                    <span className="text-xs font-medium text-[var(--text-muted)] break-words">
                      {locationMeta}
                    </span>
                  )}
                </div>

                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] break-words [overflow-wrap:anywhere]">
                  {match.display_name}
                </h2>
                <p className="text-sm font-medium text-[var(--accent-ink)]">{card.headline}</p>
                {card.target_headline && (
                  <p className="text-sm text-[var(--text-secondary)] editorial-prose pt-0.5 break-words">
                    {card.target_headline}
                  </p>
                )}
              </div>
            </div>

            <Button
              variant={isSaved ? "secondary" : "outline"}
              size="sm"
              onClick={onToggleSave}
              disabled={saving}
              aria-pressed={isSaved}
              className="shrink-0 self-start min-h-[44px]"
            >
              <Bookmark
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
                fill={isSaved ? "currentColor" : "none"}
              />
              <span>{isSaved ? "Saved" : "Save match"}</span>
            </Button>
          </div>
        </div>

        {/* Always-visible top reasons & qualitative factor balance */}
        <div className="p-5 sm:p-7 space-y-6">
          {topReasons.length > 0 && (
            <section aria-label="Key compatibility highlights" className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Why this introduction stands out
              </h3>
              <ul className="space-y-2 text-[0.9375rem] text-[var(--text-primary)] leading-relaxed">
                {topReasons.map((reason, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--accent)] shrink-0"
                    />
                    <span className="min-w-0 break-words">{reason}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Qualitative factor balance bars (no numeric scores) */}
          <section
            aria-label="Qualitative compatibility factors"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2 border-t border-[var(--border-subtle)]"
          >
            {factors.map((f) => (
              <div key={f.id} className="space-y-1.5 py-1 min-w-0">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--text-secondary)] truncate">
                    {f.label}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1" aria-hidden="true">
                  {[1, 2, 3, 4].map((step) => {
                    const active = step <= f.level;
                    const barColor = !active
                      ? "bg-[var(--bg-subtle)]"
                      : f.tone === "cyan"
                      ? "bg-[var(--accent)]"
                      : f.tone === "warm"
                      ? "bg-[var(--status-warm)]"
                      : f.tone === "caution"
                      ? "bg-[var(--status-caution)]"
                      : "bg-[var(--border-strong)]";
                    return <span key={step} className={cn("h-1.5 rounded-full", barColor)} />;
                  })}
                </div>
                <p className="text-xs text-[var(--text-muted)]">{f.tierLabel}</p>
              </div>
            ))}
          </section>

          {/* Progressive disclosure for deeper reasons, tensions & starters */}
          <div className="border-t border-[var(--border-subtle)] pt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-muted)]">
              <strong className="font-semibold text-[var(--text-secondary)]">
                Context shared:
              </strong>{" "}
              {match.how_much_we_know}
            </span>

            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] interactive-press cursor-pointer"
            >
              <span>{expanded ? "Hide full breakdown" : "Explore full breakdown & starters"}</span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform duration-150",
                  expanded && "rotate-180"
                )}
                aria-hidden="true"
              />
            </button>
          </div>

          {expanded && (
            <div className="space-y-6 pt-3 border-t border-[var(--border-subtle)]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                {card.shared_ground && card.shared_ground.length > 0 && (
                  <section className="space-y-2 min-w-0">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      Shared ground
                    </h3>
                    <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                      {card.shared_ground.map((item, idx) => (
                        <li key={idx} className="break-words">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {card.aligned_perspectives && card.aligned_perspectives.length > 0 && (
                  <section className="space-y-2 min-w-0">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      Aligned perspectives
                    </h3>
                    <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                      {card.aligned_perspectives.map((item, idx) => (
                        <li key={idx} className="break-words">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {card.complementary_dynamics && card.complementary_dynamics.length > 0 && (
                  <section className="space-y-2 min-w-0">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      What helps &amp; balances
                    </h3>
                    <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                      {card.complementary_dynamics.map((item, idx) => (
                        <li key={idx} className="break-words">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {card.differences_worth_exploring && card.differences_worth_exploring.length > 0 && (
                  <section className="space-y-2 min-w-0">
                    <h3 className="text-sm font-semibold text-[var(--status-caution)]">
                      Differences to keep in mind
                    </h3>
                    <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                      {card.differences_worth_exploring.map((item, idx) => (
                        <li key={idx} className="break-words">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {card.practical_readiness && card.practical_readiness.length > 0 && (
                  <section className="space-y-2 md:col-span-2 min-w-0">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      Practical readiness
                    </h3>
                    <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                      {card.practical_readiness.map((item, idx) => (
                        <li key={idx} className="break-words">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>

              {card.shared_life_insight && (
                <blockquote className="rounded-[14px] border border-[var(--accent-ink)]/20 bg-[var(--accent-soft)] p-4 sm:p-5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-ink)]">
                    <Quote className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>A lesson they chose to share</span>
                  </div>
                  <p className="font-display text-base sm:text-lg text-[var(--text-primary)] break-words">
                    &ldquo;{card.shared_life_insight}&rdquo;
                  </p>
                </blockquote>
              )}

              {starters.length > 0 && (
                <section className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                    <MessageCircle
                      className="h-4 w-4 text-[var(--accent-ink)] shrink-0"
                      aria-hidden="true"
                    />
                    <span>Conversation starters</span>
                  </h3>
                  <div className="space-y-2">
                    {starters.map((starter, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 px-4 py-3"
                      >
                        <p className="text-sm text-[var(--text-primary)] break-words min-w-0">
                          &ldquo;{starter}&rdquo;
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCopyStarter(starter, idx)}
                          aria-label={`Copy conversation starter ${idx + 1}`}
                          className="self-end sm:self-center shrink-0 min-h-[38px]"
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
            </div>
          )}
        </div>
      </Card>
    </motion.article>
  );
}
