import type { HTMLAttributes, ReactNode } from "react";
import { dsCn } from "./ds-cn";

/** Small status labels (e.g. catalog counts, featured). */
export type BadgeTone = "neutral" | "accent" | "highlight" | "success" | "danger";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-ds-surface-soft text-ds-muted border-ds-line",
  accent: "bg-ds-accent-soft text-ds-accent border-ds-accent/20",
  highlight: "bg-ds-highlight text-ds-ink border-ds-highlight",
  success: "bg-ds-success-soft text-ds-success border-ds-success/20",
  danger: "bg-ds-danger-soft text-ds-danger border-ds-danger/20",
};

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
  children: ReactNode;
};

export function Badge({
  tone = "neutral",
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={dsCn(
        "inline-flex min-h-6 items-center rounded-ds-pill border px-2 font-ds-mono text-ds-meta font-medium",
        toneClasses[tone],
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}