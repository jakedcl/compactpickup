import type { ReactNode } from "react";
import { dsCn } from "./ds-cn";

/**
 * Masking tape: the ONLY yellow in the product. Variants: kicker (above a heading), corner (year tag on a card photo),
 * chip (active filter, put it inside a <button>), nav (decorative strip under the current nav label).
 * Text must come from data. If the text repeats something visible, pass hidden so screen readers skip it.
 */
export type TapeVariant = "kicker" | "corner" | "chip" | "nav";
export type TapeShape = "a" | "b" | "c";

export type TapeTagProps = {
  variant?: TapeVariant;
  shape?: TapeShape;
  hidden?: boolean;
  className?: string;
  children?: ReactNode;
};

export function TapeTag({ variant = "kicker", shape = "a", hidden, className, children }: TapeTagProps) {
  const decorative = hidden || variant === "nav";
  return (
    <span
      data-identity="tape"
      data-shape={shape}
      aria-hidden={decorative ? true : undefined}
      className={dsCn(
        "st-tape",
        `st-tape--${variant}`,
        variant === "nav" && "ds-tape-wipe",
        className,
      )}
    >
      {variant === "nav" ? null : children}
    </span>
  );
}
