import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-[10px] font-medium interactive-press disabled:pointer-events-none disabled:opacity-50 min-h-[44px] px-5 py-2.5 text-sm cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--accent)] text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)] font-semibold",
        secondary:
          "bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] border border-[var(--border-subtle)]",
        outline:
          "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] hover:border-[var(--border-strong)]",
        ghost:
          "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]",
        danger:
          "bg-[var(--danger-soft)] text-[var(--danger)] border border-[var(--danger)]/35 hover:border-[var(--danger)]",
      },
      size: {
        default: "min-h-[44px] px-5 py-2.5 text-sm",
        sm: "min-h-[38px] px-3.5 py-2 text-sm rounded-[8px]",
        lg: "min-h-[48px] px-7 py-3 text-base rounded-[12px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";
