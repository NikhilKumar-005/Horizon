"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, ChevronDown, ChevronUp, Info, MailCheck } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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

  const allowedList = React.useMemo(
    () => health?.allowed_domains ?? ["demo-university.edu"],
    [health?.allowed_domains]
  );
  const allowedDomains = allowedList.join(", ");

  const emailDomainError = React.useMemo(() => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes("@")) return null;
    const domain = trimmed.split("@").pop() ?? "";
    if (domain.includes(".") && !allowedList.some((d) => domain === d.toLowerCase())) {
      return `Use an address ending in ${allowedDomains}.`;
    }
    return null;
  }, [email, allowedList, allowedDomains]);

  async function redirectAfterLogin() {
    try {
      window.sessionStorage.setItem("horizon-has-session", "1");
    } catch {
      // Ignore storage failures
    }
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
    if (emailDomainError) {
      setErrorMsg(emailDomainError);
      return;
    }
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

  return (
    <div className="mx-auto max-w-md space-y-6 py-2 sm:py-6">
      <div
        role="status"
        className="rounded-[14px] border border-[var(--accent-ink)]/25 bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--text-primary)] flex gap-3 items-start"
      >
        <Info className="h-4 w-4 text-[var(--accent-ink)] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="min-w-0">
          <strong className="font-semibold">Demo mode:</strong> No real email is sent. After entering an allowed campus email (e.g.{" "}
          <span className="font-mono-code text-xs break-all">name@{allowedDomains}</span>), use verification code{" "}
          <strong className="font-mono-code tabular-nums">123456</strong>.
        </div>
      </div>

      <Card>
        <div className="p-6 sm:p-7 space-y-5">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {step === "email" ? "Sign in or register" : "Enter verification code"}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              {step === "email"
                ? `Only university addresses ending in ${allowedDomains} are accepted.`
                : `Confirming ${email}.`}
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-[10px] border border-[var(--danger)]/35 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]"
            >
              {errorMsg}
            </div>
          )}

          {demoNotice && step === "code" && (
            <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 text-sm text-[var(--text-secondary)] flex gap-2.5 items-start">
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
                  aria-invalid={Boolean(emailDomainError)}
                  aria-describedby={emailDomainError ? "email-domain-hint" : undefined}
                  placeholder={`alex.chen@${allowedDomains}`}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                />
                {emailDomainError && (
                  <p id="email-domain-hint" className="text-xs text-[var(--danger)] mt-1.5">
                    {emailDomainError}
                  </p>
                )}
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
                  autoCapitalize="none"
                  autoCorrect="off"
                  required
                  className="font-mono-code tracking-[0.15em]"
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
        </div>
      </Card>

      {health?.demo_mode && demoData?.accounts && demoData.accounts.length > 0 && (
        <div className="text-center space-y-2">
          <button
            type="button"
            onClick={() => setShowDemoPicker((prev) => !prev)}
            aria-expanded={showDemoPicker}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-4 py-2 rounded-[10px] hover:bg-[var(--bg-subtle)] interactive-press cursor-pointer"
          >
            <span>Try a demo account</span>
            {showDemoPicker ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {showDemoPicker && (
            <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-left space-y-2 shadow-[var(--shadow-card)]">
              <p className="text-xs font-medium text-[var(--text-muted)] px-1 pb-1">
                Seeded Horizon University profiles for local exploration:
              </p>
              <div className="divide-y divide-[var(--border-subtle)]">
                {demoData.accounts.map((acc) => (
                  <button
                    key={acc.user_id}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDemoLogin(acc.user_id)}
                    className="flex min-h-[48px] w-full items-center justify-between gap-3 px-2.5 py-2.5 text-left rounded-[10px] hover:bg-[var(--bg-subtle)] transition-[background-color] duration-150 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {acc.display_name}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] truncate">{acc.note}</div>
                    </div>
                    <span className="text-xs font-semibold text-[var(--accent-ink)] shrink-0">
                      Sign in
                    </span>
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
