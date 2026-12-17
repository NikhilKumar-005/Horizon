import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, ShieldCheck } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="space-y-14 sm:space-y-16 py-2 sm:py-6">
      {/* Editorial Campus Hero + Match Specimen */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-7 space-y-6 min-w-0">
          <div className="text-sm font-medium text-[var(--accent-ink)]">
            Horizon University · Peer compatibility
          </div>

          <h1 className="font-display text-4xl sm:text-[2.75rem] font-semibold tracking-[-0.028em] text-[var(--text-primary)] leading-[1.09]">
            Find the people on campus you&apos;ll actually click with, without photos, swipes, or popularity contests.
          </h1>

          <p className="text-base sm:text-lg text-[var(--text-secondary)] editorial-prose">
            HORIZON helps university students find thoughtful friends, study partners, and project collaborators through shared values, communication rhythm, and how strengths balance one another.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link
              href="/auth"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] bg-[var(--accent)] px-6 py-3 text-base font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)] interactive-press"
            >
              <span>Get started</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/auth"
              className="inline-flex min-h-[48px] items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 text-base font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] interactive-press"
            >
              Sign in with campus email
            </Link>
          </div>
        </div>

        {/* Sample explainable introduction artifact */}
        <aside
          aria-label="Example explainable match card preview"
          className="lg:col-span-5 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-5 min-w-0"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
            <div>
              <p className="text-xs font-semibold text-[var(--accent-ink)]">
                Sample introduction format
              </p>
              <p className="font-display text-lg font-semibold text-[var(--text-primary)] mt-0.5">
                Why two students click
              </p>
            </div>
            <span className="inline-flex items-center rounded-full border border-[var(--accent-ink)]/25 bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-ink)]">
              Meaningful fit
            </span>
          </div>

          <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="h-4 w-4 text-[var(--accent-ink)] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>Shared weight on craftsmanship and intellectual humility</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="h-4 w-4 text-[var(--status-warm)] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>Complementary skills: systems backend paired with interaction design</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="h-4 w-4 text-[var(--status-caution)] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>Difference named upfront: quiet focus vs. quick brainstorming</span>
            </li>
          </ul>

          <div className="grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-4">
            <div className="space-y-1">
              <span className="block text-xs font-medium text-[var(--text-muted)]">
                Values &amp; perspectives
              </span>
              <div className="grid grid-cols-4 gap-1" aria-hidden="true">
                <span className="h-1.5 rounded-full bg-[var(--accent)]" />
                <span className="h-1.5 rounded-full bg-[var(--accent)]" />
                <span className="h-1.5 rounded-full bg-[var(--accent)]" />
                <span className="h-1.5 rounded-full bg-[var(--accent)]" />
              </div>
            </div>
            <div className="space-y-1">
              <span className="block text-xs font-medium text-[var(--text-muted)]">
                Complementary fit
              </span>
              <div className="grid grid-cols-4 gap-1" aria-hidden="true">
                <span className="h-1.5 rounded-full bg-[var(--status-warm)]" />
                <span className="h-1.5 rounded-full bg-[var(--status-warm)]" />
                <span className="h-1.5 rounded-full bg-[var(--status-warm)]" />
                <span className="h-1.5 rounded-full bg-[var(--bg-subtle)]" />
              </div>
            </div>
          </div>
        </aside>
      </section>

      {/* Architectural 2-column explanation without generic icon-tile grids */}
      <section
        aria-labelledby="how-it-differs"
        className="border-t border-[var(--border-subtle)] pt-10 sm:pt-12 grid grid-cols-1 md:grid-cols-2 gap-10"
      >
        <div className="space-y-3 min-w-0">
          <div className="flex items-center gap-2.5 text-[var(--accent-ink)]">
            <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h2 id="how-it-differs" className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              Explainable depth over hobby checklists
            </h2>
          </div>
          <p className="text-base text-[var(--text-secondary)] editorial-prose">
            Two students can share identical playlists yet work at cross-purposes when stress hits or deadlines tighten. HORIZON evaluates alignment in values, complementary strengths, communication cadence, and schedule readiness so every card reads like a candid introduction.
          </p>
        </div>

        <div className="space-y-3 min-w-0">
          <div className="flex items-center gap-2.5 text-[var(--text-primary)]">
            <Lock className="h-5 w-5 shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              Private by structure, calm by design
            </h2>
          </div>
          <p className="text-base text-[var(--text-secondary)] editorial-prose">
            HORIZON collects zero photos, gender, or popularity metrics, and skips personal prompts with zero penalty. Every student gets two unhurried discovery runs per year and controls per section what informs matching separately from what shows on cards.
          </p>
        </div>
      </section>
    </div>
  );
}
