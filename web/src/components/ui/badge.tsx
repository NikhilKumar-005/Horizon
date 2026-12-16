import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({
  variant = "neutral",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "neutral" | "accent" | "warm" | "caution";
}) {
  const styles = {
    neutral: "bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-hairline)]",
    accent: "bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/25",
    warm: "bg-[var(--status-warm-soft)] text-[var(--status-warm)] border-[var(--status-warm)]/25",
    caution: "bg-[var(--status-caution-soft)] text-[var(--status-caution)] border-[var(--status-caution)]/25",
  }[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium",
        styles,
        className
      )}
      {...props}
    />
  );
}
