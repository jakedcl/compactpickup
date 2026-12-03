import type { ButtonHTMLAttributes, ReactNode } from "react";
import { dsCn } from "./ds-cn";
import { dsFocusRing, dsMotionSafe } from "./ds-focus";

/** Filter pills and toggles. selected highlights with accent-soft fill. */
export type ChipVariant = "default" | "selected";

export type ChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ChipVariant;
  count?: number;
  children: ReactNode;
};

export function Chip({
  variant = "default",
  count,
  className,
  type = "button",
  children,
  ...rest
}: ChipProps) {
  return (
    <button
      type={type}
      className={dsCn(
        "inline-flex min-h-11 items-center gap-1.5 rounded-ds-pill px-3.5 font-ds-sans text-ds-chip font-medium",
        dsFocusRing,
        dsMotionSafe,
        "motion-safe:active:scale-[0.97]",
        variant === "selected"
          ? "bg-ds-accent-soft text-ds-accent border border-ds-accent/30"
          : "bg-ds-surface-soft text-ds-ink border border-ds-line hover:border-ds-muted",
        className,
      )}
      aria-pressed={variant === "selected"}
      {...rest}
    >
      <span>{children}</span>
      {count !== undefined ? (
        <span className="font-ds-mono text-ds-meta text-ds-muted" aria-hidden>
          {count}
        </span>
      ) : null}
    </button>
  );
}