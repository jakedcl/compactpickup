import type { HTMLAttributes } from "react";
import { dsCn } from "./ds-cn";

/** Loading placeholder; respects prefers-reduced-motion. */
export type SkeletonProps = HTMLAttributes<HTMLDivElement> & {
  rounded?: "sm" | "md" | "lg" | "pill";
};

const roundedMap = {
  sm: "rounded-ds-sm",
  md: "rounded-ds-md",
  lg: "rounded-ds-lg",
  pill: "rounded-ds-pill",
};

export function Skeleton({
  rounded = "md",
  className,
  ...rest
}: SkeletonProps) {
  return (
    <div
      aria-hidden
      className={dsCn(
        "bg-ds-line/80",
        roundedMap[rounded],
        "motion-safe:animate-pulse motion-reduce:animate-none",
        className,
      )}
      {...rest}
    />
  );
}