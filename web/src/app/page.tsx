import React from "react";
import Link from "next/link";
import { ArrowRight, Compass, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function LandingPage() {
  return (
    <div className="space-y-16 py-4 sm:py-8">
      <section className="space-y-6 max-w-3xl">
        <p className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-1 text-xs font-medium text-[var(--text-secondary)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          <span>Horizon University · Non-dating, non-swiping people discovery</span>
        </p>

        <h1 className="font-serif-display text-4xl sm:text-5xl font-medium tracking-tight text-[var(--text-primary)] leading-[1.12] text-balance">
          Find the people on campus you&apos;ll actually click with — without photos, swipes, or popularity contests.
        </h1>

        <p className="text-lg text-[var(--text-secondary)] editorial-prose">
          HORIZON helps students discover thoughtful friends, study partners, and project collaborators through deeper alignment in values, how you recharge under stress, and how your strengths balance one another.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Link
            href="/auth"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-7 py-3.5 text-base font-medium text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)] shadow-sm min-h-[48px]"
          >
            <span>Get started</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/auth"
            className="inline-flex items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-3.5 text-base font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] min-h-[48px]"
          >
            Sign in with campus email
          </Link>
        </div>
      </section>

      <section aria-labelledby="how-it-differs" className="space-y-6">
        <h2 id="how-it-differs" className="font-serif-display text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
          Why HORIZON feels different
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                Compatibility, not surface overlap
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Two people can share identical hobbies yet clash completely in how they communicate, build things, or handle pressure. We look at values, complementary skills, and rhythm too.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--status-warm-soft)] text-[var(--status-warm)]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                No photos, no scores, no ranking pressure
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                You never see &ldquo;89% compatible&rdquo; or popularity feeds. Instead, you read honest, grounded cards explaining why two people might get along — including differences worth talking about.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                Intentional &amp; private by default
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Skip anything personal with zero penalty. Control what can be used for matching separately from what appears on cards, and take two unhurried discovery moments per year.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section aria-labelledby="privacy-promise" className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/60 p-6 sm:p-8 space-y-3">
        <h2 id="privacy-promise" className="font-serif-display text-2xl font-medium text-[var(--text-primary)]">
          Our privacy promise
        </h2>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] editorial-prose">
          HORIZON never collects or displays profile photos, gender, or appearance. Your private reflection notes stay yours — even life lessons are kept hidden unless you explicitly choose to share them. You can edit, hide, or permanently delete your data or account at any moment.
        </p>
      </section>
    </div>
  );
}
