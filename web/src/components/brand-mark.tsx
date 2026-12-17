"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: { box: "h-9 w-9 p-1.5 rounded-[10px]", img: "h-6 w-[20px]" },
  md: { box: "h-11 w-11 p-2 rounded-[12px]", img: "h-7 w-[24px]" },
  lg: { box: "h-14 w-14 p-2.5 rounded-[14px]", img: "h-9 w-[31px]" },
};

/**
 * Renders HORIZON's canonical Vector.svg mark at its native 82:96 aspect ratio.
 * Uses a light mineral plate in dark mode so the internal #2B2B2B drop-pin paths
 * stay legible without altering or recoloring the mark itself.
 */
export function BrandMark({ size = "sm", className }: BrandMarkProps) {
  const spec = SIZE_CLASSES[size];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center border border-[var(--border-subtle)] bg-[#f5f8f9]",
        spec.box,
        className
      )}
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/horizon-mark.svg"
        alt=""
        width={82}
        height={96}
        className={cn("block object-contain", spec.img)}
      />
    </span>
  );
}
