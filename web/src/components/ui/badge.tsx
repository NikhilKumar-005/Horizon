import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({
  variant = "neutral",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "neutral" | "accent" | "warm" | "caution" | "danger";
}) {
  const styles = {
    neutral: "bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]",
    accent: "bg-[var(--accent-soft)] text-[var(--accent-ink)] border-[var(--accent-ink)]/25",
    warm: "bg-[var(--status-warm-soft)] text-[var(--status-warm)] border-[var(--status-warm)]/25",
    caution: "bg-[var(--status-caution-soft)] text-[var(--status-caution)] border-[var(--status-caution)]/25",
    danger: "bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger)]/30",
  }[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums whitespace-nowrap shrink-0",
        styles,
        className
      )}
      {...props}
    />
  );
}
