import type { ReactNode } from "react";
import { dsCn } from "@/components/ui/ds-cn";
import { TapeTag } from "@/components/ui/ds-index";

/** Shared max-width wrapper for redesigned catalog pages (phase 5+). */
export function CatalogPageShell({
  children,
  narrow,
}: {
  children: ReactNode;
  narrow?: boolean;
}) {
  return (
    <main className="bg-ds-surface font-ds-sans text-ds-body text-ds-ink antialiased">
      <div
        className={dsCn(
          "mx-auto px-4 py-8 md:px-8 md:py-12",
          narrow ? "max-w-xl" : "max-w-[1240px]",
        )}
      >
        {children}
      </div>
    </main>
  );
}

export function CatalogPageHeader({
  kicker,
  title,
  lede,
}: {
  kicker?: string;
  title: string;
  lede?: string | null;
}) {
  return (
    <header className="mb-8 md:mb-10">
      {kicker ? (
        <TapeTag variant="kicker">{kicker}</TapeTag>
      ) : null}
      <h1 className="mt-3 text-ds-h1 font-semibold tracking-tight text-ds-ink">{title}</h1>
      {lede ? <p className="mt-3 max-w-2xl text-ds-body leading-relaxed text-ds-muted">{lede}</p> : null}
    </header>
  );
}