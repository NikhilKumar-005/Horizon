"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Info, ShieldCheck, Trash2 } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useThemePref } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { BrandLoadingScreen } from "@/components/ui/skeleton";

export default function SettingsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme, setTheme } = useThemePref();

  const [confirmMode, setConfirmMode] = useState<"data" | "account" | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: me, isLoading, error } = useQuery({
    queryKey: ["me"],
    queryFn: api.getMe,
    retry: false,
  });

  useEffect(() => {
    if (error && (error as ApiError).status === 401) {
      router.push("/auth");
    }
  }, [error, router]);

  async function handleConfirmAction() {
    if (!confirmMode) return;
    setBusy(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      if (confirmMode === "data") {
        await api.deleteMyData();
        await queryClient.invalidateQueries();
        setStatusMsg("Your profile reflections, onboarding answers, and saved matches have been cleared.");
        setConfirmMode(null);
      } else {
        await api.deleteAccount();
        try {
          window.sessionStorage.removeItem("horizon-has-session");
        } catch {
          // Ignore
        }
        queryClient.clear();
        router.push("/");
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : "Action could not be completed.");
      setConfirmMode(null);
    } finally {
      setBusy(false);
    }
  }

  if (isLoading) {
    return <BrandLoadingScreen label="Loading account settings" cards={2} />;
  }

  if (!me) return null;

  return (
    <div className="space-y-8 max-w-3xl">
      <header className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
          Settings &amp; privacy
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] editorial-prose">
          Manage your appearance, understand how HORIZON evaluates compatibility, or remove your information anytime.
        </p>
      </header>

      {statusMsg && (
        <div
          role="status"
          className="rounded-[12px] border border-[var(--status-warm)]/35 bg-[var(--status-warm-soft)] px-4 py-3 text-sm text-[var(--status-warm)]"
        >
          {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-[12px] border border-[var(--danger)]/35 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]"
        >
          {errorMsg}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Appearance</CardTitle>
          <CardDescription>Choose how HORIZON looks on this device.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Theme selection">
            {(["system", "light", "dark"] as const).map((t) => (
              <Button
                key={t}
                variant={theme === t ? "default" : "outline"}
                size="sm"
                aria-pressed={theme === t}
                onClick={() => setTheme(t)}
                className="capitalize min-h-[44px] px-5"
              >
                {t}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[var(--status-warm)] shrink-0" aria-hidden="true" />
            <CardTitle className="text-xl">Per-section privacy controls</CardTitle>
          </div>
          <CardDescription>
            Every section in your profile has independent switches for whether it helps find matches and whether it appears on match cards.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/profile#privacy"
            className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] interactive-press"
          >
            Edit privacy toggles in My Profile
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
            <CardTitle className="text-xl">About the personality reflection &amp; limitations</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[var(--text-secondary)] editorial-prose">
          <p>
            <strong className="text-[var(--text-primary)]">Not an official MBTI instrument:</strong> HORIZON&apos;s 16-item reflection is a self-developed conversational guide, not a Myers-Briggs Type Indicator instrument or clinical diagnostic, and is not psychometrically validated.
          </p>
          <p>
            <strong className="text-[var(--text-primary)]">Rule-based discovery:</strong> Adaptive follow-up questions and compatibility explanations use deterministic, hand-authored rules over your structured choices rather than generative AI or opaque machine learning.
          </p>
          <p>
            <strong className="text-[var(--text-primary)]">Continuous traits over labels:</strong> Personality types reflect continuous preferences that shift with context, so HORIZON treats them gently alongside values, communication, and goals.
          </p>
        </CardContent>
      </Card>

      <Card className="border-[var(--danger)]/35">
        <CardHeader>
          <div className="flex items-center gap-2 text-[var(--danger)]">
            <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <CardTitle className="text-xl text-[var(--danger)]">Data &amp; account removal</CardTitle>
          </div>
          <CardDescription className="break-words [overflow-wrap:anywhere]">
            Signed in as {me.user.university_email}.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-[var(--border-subtle)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 first:pt-0">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--text-primary)]">Delete my profile data</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Clears your reflections, onboarding answers, and saved matches while keeping your campus account.
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => setConfirmMode("data")} className="shrink-0 min-h-[44px]">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Delete my data</span>
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 last:pb-0">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--text-primary)]">Delete my account permanently</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Permanently deletes your account, sessions, profile, discovery history, and saved matches.
              </div>
            </div>
            <Button variant="danger" size="sm" onClick={() => setConfirmMode("account")} className="shrink-0 min-h-[44px]">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Delete account</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={confirmMode !== null} onOpenChange={(open) => !open && setConfirmMode(null)}>
        <DialogContent>
          <DialogTitle>
            {confirmMode === "account" ? "Permanently delete your account?" : "Delete your profile data?"}
          </DialogTitle>
          <DialogDescription>
            {confirmMode === "account"
              ? "This will permanently remove your account, profile reflections, discovery runs, and saved matches. This action cannot be undone."
              : "This will erase your onboarding answers, profile reflections, privacy preferences, and saved matches. You can fill out onboarding again afterward."}
          </DialogDescription>
          <div className="flex justify-end gap-3 pt-6">
            <Button variant="ghost" onClick={() => setConfirmMode(null)} disabled={busy}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmAction} disabled={busy}>
              {busy ? "Deleting..." : confirmMode === "account" ? "Yes, delete account" : "Yes, delete my data"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
