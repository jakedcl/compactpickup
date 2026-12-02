import type { HTMLAttributes, ReactNode } from "react";
import { dsCn } from "./ds-cn";

/** Soft grouped block (spec groups, scan panels in later phases). */
export type PanelVariant = "soft" | "outline";

const variantClasses: Record<PanelVariant, string> = {
  soft: "bg-ds-surface-soft border border-transparent",
  outline: "bg-ds-surface border border-ds-line",
};

export type PanelProps = HTMLAttributes<HTMLDivElement> & {
  variant?: PanelVariant;
  title?: string;
  children: ReactNode;
};

export function Panel({
  variant = "soft",
  title,
  className,
  children,
  ...rest
}: PanelProps) {
  return (
    <section
      className={dsCn("rounded-ds-lg p-4 md:p-5", variantClasses[variant], className)}
      {...rest}
    >
      {title ? (
        <h3 className="mb-3 font-ds-sans text-ds-h2 font-semibold tracking-tight text-ds-ink">
          {title}
        </h3>
      ) : null}
      {children}
    </section>
  );
}