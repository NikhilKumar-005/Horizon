"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, ChevronDown, ChevronUp, Info, MailCheck } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

export default function AuthPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [code, setCode] = useState("");
  const [demoNotice, setDemoNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showDemoPicker, setShowDemoPicker] = useState(false);

  const { data: health } = useQuery({
    queryKey: ["health"],
    queryFn: api.getHealth,
  });

  const { data: demoData } = useQuery({
    queryKey: ["demo-accounts"],
    queryFn: api.getDemoAccounts,
    enabled: Boolean(health?.demo_mode),
  });

  async function redirectAfterLogin() {
    await queryClient.invalidateQueries({ queryKey: ["me"] });
    const me = await queryClient.fetchQuery({ queryKey: ["me"], queryFn: api.getMe });
    if (me.onboarding_complete) {
      router.push("/discover");
    } else {
      router.push("/onboarding");
    }
  }

  async function handleRequestCode(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await api.requestCode(email, displayName || undefined);
      setDemoNotice(res.message);
      setStep("code");
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : "Could not continue with that email.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await api.verifyCode(email, code, displayName || undefined);
      await redirectAfterLogin();
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : "Could not verify code.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoLogin(userId: string) {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await api.demoLogin(userId);
      await redirectAfterLogin();
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : "Could not sign into demo account.");
    } finally {
      setSubmitting(false);
    }
  }

  const allowedDomains = health?.allowed_domains?.join(", ") || "demo-university.edu";

  return (
    <div className="mx-auto max-w-md space-y-6 py-4">
      <div
        role="status"
        className="rounded-xl border border-[var(--status-caution)]/30 bg-[var(--status-caution-soft)] px-4 py-3 text-sm text-[var(--text-primary)] flex gap-3 items-start"
      >
        <Info className="h-4 w-4 text-[var(--status-caution)] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <strong className="font-medium">Demo mode:</strong> No real email is sent. After entering an allowed campus email (e.g.{" "}
          <span className="font-mono text-xs">name@{allowedDomains}</span>), use verification code{" "}
          <strong className="font-mono">123456</strong>.
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{step === "email" ? "Sign in or register" : "Enter verification code"}</CardTitle>
          <CardDescription>
            {step === "email"
              ? `Only university addresses ending in ${allowedDomains} are accepted.`
              : `Confirming ${email}.`}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]"
            >
              {errorMsg}
            </div>
          )}

          {demoNotice && step === "code" && (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3 text-sm text-[var(--text-secondary)] flex gap-2.5 items-start">
              <MailCheck className="h-4 w-4 text-[var(--status-warm)] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{demoNotice}</span>
            </div>
          )}

          {step === "email" ? (
            <form onSubmit={handleRequestCode} className="space-y-4">
              <div>
                <Label htmlFor="university-email">University email</Label>
                <Input
                  id="university-email"
                  name="university_email"
                  type="email"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  placeholder={`alex.chen@${allowedDomains}`}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                />
              </div>

              <div>
                <Label htmlFor="display-name">Preferred name (for new accounts)</Label>
                <Input
                  id="display-name"
                  name="display_name"
                  type="text"
                  autoComplete="name"
                  placeholder="How you'd like classmates to know you"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                <span>{submitting ? "Checking email..." : "Continue"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div>
                <Label htmlFor="verification-code">Demo verification code</Label>
                <Input
                  id="verification-code"
                  name="code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  placeholder="123456"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <Button type="submit" className="flex-1" disabled={submitting}>
                  {submitting ? "Signing in..." : "Verify & continue"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setStep("email");
                    setCode("");
                    setErrorMsg(null);
                  }}
                >
                  Change email
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {health?.demo_mode && demoData?.accounts && demoData.accounts.length > 0 && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => setShowDemoPicker((prev) => !prev)}
            aria-expanded={showDemoPicker}
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] py-2 px-3 rounded-lg"
          >
            <span>Try a demo account</span>
            {showDemoPicker ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          {showDemoPicker && (
            <div className="mt-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-left space-y-2">
              <p className="text-xs text-[var(--text-muted)] mb-2">
                Seeded Horizon University profiles for local exploration:
              </p>
              <div className="grid grid-cols-1 gap-2">
                {demoData.accounts.map((acc) => (
                  <button
                    key={acc.user_id}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDemoLogin(acc.user_id)}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 px-3.5 py-2.5 text-left hover:bg-[var(--bg-subtle)] transition-colors"
                  >
                    <div>
                      <div className="text-sm font-medium text-[var(--text-primary)]">{acc.display_name}</div>
                      <div className="text-xs text-[var(--text-muted)]">{acc.note}</div>
                    </div>
                    <span className="text-xs font-medium text-[var(--accent)]">Use</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
