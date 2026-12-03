import type { HTMLAttributes, ReactNode } from "react";
import { dsCn } from "./ds-cn";

/** Bordered surface with optional card shadow (result tiles, maker tiles). */
export type CardPadding = "none" | "sm" | "md" | "lg";
export type CardElevation = "flat" | "card";

const paddingClasses: Record<CardPadding, string> = {
  none: "p-0",
  sm: "p-3",
  md: "p-4",
  lg: "p-6",
};

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  padding?: CardPadding;
  elevation?: CardElevation;
  children: ReactNode;
};

export function Card({
  padding = "md",
  elevation = "card",
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={dsCn(
        "overflow-hidden rounded-ds-md border border-ds-line bg-ds-surface text-ds-ink",
        elevation === "card" && "shadow-ds-card",
        paddingClasses[padding],
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}