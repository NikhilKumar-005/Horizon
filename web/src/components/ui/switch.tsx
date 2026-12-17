import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@/lib/utils";

export const Switch = React.forwardRef<
  React.ComponentRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    className={cn(
      "peer relative inline-flex h-7 w-12 min-h-[28px] min-w-[48px] shrink-0 cursor-pointer items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] transition-[background-color,border-color] duration-150 data-[state=checked]:bg-[var(--accent)] data-[state=checked]:border-[var(--accent-ink)]/40 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  >
    <SwitchPrimitive.Thumb
      className={cn(
        "pointer-events-none block h-5 w-5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)]/40 transition-transform duration-150 ease-[var(--ease-out)] translate-x-1 data-[state=checked]:translate-x-6 data-[state=checked]:bg-[var(--ink-strong)]"
      )}
    />
  </SwitchPrimitive.Root>
));
Switch.displayName = "Switch";
