"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bookmark, Compass, LogOut, Menu, Moon, Settings, Sun, User, X } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { BrandMark } from "./brand-mark";
import { useThemePref } from "./providers";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/profile", label: "My Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
];

const PUBLIC_PATHS = new Set(["/", "/auth"]);
const SESSION_HINT_KEY = "horizon-has-session";

export function NavShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme, resolvedTheme, setTheme } = useThemePref();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [canProbeSession, setCanProbeSession] = useState(false);

  const isPublicRoute = PUBLIC_PATHS.has(pathname);

  useEffect(() => {
    try {
      const hint = window.sessionStorage.getItem(SESSION_HINT_KEY) === "1";
      setCanProbeSession(!isPublicRoute || hint);
    } catch {
      setCanProbeSession(!isPublicRoute);
    }
  }, [isPublicRoute]);

  const { data: me, error: meError } = useQuery({
    queryKey: ["me"],
    queryFn: api.getMe,
    retry: false,
    enabled: canProbeSession,
  });

  useEffect(() => {
    try {
      if (me) {
        window.sessionStorage.setItem(SESSION_HINT_KEY, "1");
      } else if (meError) {
        window.sessionStorage.removeItem(SESSION_HINT_KEY);
      }
    } catch {
      // Ignore storage access restriction
    }
  }, [me, meError]);

  async function handleLogout() {
    await api.logout();
    try {
      window.sessionStorage.removeItem(SESSION_HINT_KEY);
    } catch {
      // Ignore
    }
    queryClient.clear();
    router.push("/");
  }

  function cycleTheme() {
    const order = ["system", "light", "dark"] as const;
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
  }

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a
        href="#main-content"
        className="visually-hidden left-4 top-4 z-50 inline-flex min-h-[44px] items-center rounded-[10px] bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)]"
      >
        Skip to content
      </a>

      <header
        className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/92 backdrop-blur-md"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 sm:px-6 py-3 min-h-[64px]">
          <Link
            href={me ? "/discover" : "/"}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-[10px] pr-2"
          >
            <BrandMark size="sm" />
            <span className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--text-primary)]">
              HORIZON
            </span>
          </Link>

          {me && (
            <nav aria-label="Primary" className="hidden lg:flex items-center gap-1 min-w-0">
              {NAV_LINKS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-[10px] px-3.5 py-2 text-sm font-medium transition-[background-color,color] duration-150",
                      active
                        ? "bg-[var(--accent-soft)] text-[var(--accent-ink)] font-semibold"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          )}

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={cycleTheme}
              aria-label={`Theme: ${theme}. Switch appearance`}
              title={`Theme: ${theme}`}
              className="min-h-[44px] min-w-[44px] px-3"
            >
              {resolvedTheme === "dark" ? (
                <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden sm:inline capitalize text-xs font-medium">{theme}</span>
            </Button>

            {me ? (
              <div className="hidden lg:flex items-center gap-2.5">
                <span className="max-w-[150px] truncate text-sm font-medium text-[var(--text-secondary)] px-1.5">
                  {me.user.display_name}
                </span>
                <Button variant="outline" size="sm" onClick={handleLogout} className="min-h-[40px]">
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Sign out</span>
                </Button>
              </div>
            ) : (
              <Link
                href="/auth"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[10px] bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)] interactive-press"
              >
                Sign in
              </Link>
            )}

            {me && (
              <Button
                variant="outline"
                size="sm"
                className="lg:hidden min-h-[44px] min-w-[44px] px-2.5"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-label="Toggle navigation menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            )}
          </div>
        </div>

        {me && mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 space-y-1 shadow-[var(--shadow-card)]"
          >
            <div className="px-3 py-2 text-xs font-medium text-[var(--text-muted)] truncate border-b border-[var(--border-subtle)] mb-2">
              Signed in as {me.user.display_name}
            </div>
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex min-h-[44px] items-center gap-3 rounded-[10px] px-3.5 py-2.5 text-sm font-medium",
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--accent-ink)] font-semibold"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                handleLogout();
              }}
              className="flex min-h-[44px] w-full items-center gap-3 rounded-[10px] px-3.5 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </nav>
        )}
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 py-7 sm:py-10 min-w-0"
      >
        {children}
      </main>

      <footer
        className="mt-auto border-t border-[var(--border-subtle)] py-5 text-center text-xs text-[var(--text-muted)] px-4"
        style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-display font-semibold text-[var(--text-secondary)]">HORIZON</span>
          <span>Horizon University · Explainable peer discovery without photos, swipes, or scoreboards</span>
        </div>
      </footer>
    </div>
  );
}
