import { dsCn } from "./ds-cn";

/** Shared focus-visible ring and 44px minimum touch target helpers. */
export const dsFocusRing = dsCn(
  "outline-none",
  "focus-visible:ring-2 focus-visible:ring-ds-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ds-surface",
);

export const dsMotionSafe = dsCn(
  "motion-safe:transition-[color,background-color,border-color,box-shadow,opacity,transform]",
  "motion-safe:duration-[var(--duration-ds-base)] motion-safe:ease-[var(--ease-ds-out)]",
  "motion-reduce:transition-none",
);

export const dsTouchMin = "min-h-11 min-w-11";