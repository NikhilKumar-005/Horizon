import React from "react";
import { BrandMark } from "@/components/brand-mark";
import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-[10px] bg-[var(--bg-subtle)]", className)}
      aria-hidden="true"
    />
  );
}

export function BrandLoadingScreen({
  label = "Preparing your workspace",
  cards = 2,
}: {
  label?: string;
  cards?: number;
}) {
  return (
    <div
      className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-10 space-y-6"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="flex items-center gap-3">
        <BrandMark size="sm" />
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-[var(--text-secondary)]">{label}</p>
          <Skeleton className="h-2.5 w-36" />
        </div>
      </div>

      <div className="space-y-5">
        {Array.from({ length: cards }).map((_, i) => (
          <div
            key={i}
            className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-7 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2.5 flex-1">
                <Skeleton className="h-5 w-28 rounded-full" />
                <Skeleton className="h-7 w-52 max-w-full" />
                <Skeleton className="h-4 w-72 max-w-full" />
              </div>
              <Skeleton className="h-10 w-28 shrink-0" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
            <Skeleton className="h-16 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
