import Link from "next/link";
import { CatalogPageHeader, CatalogPageShell } from "@/components/catalog/CatalogPageShell";
import { dsCn } from "@/components/ui/ds-cn";
import { dsFocusRing } from "@/components/ui/ds-focus";

/** Shared copy for catalog 404s (server-rendered). */
export default function CatalogNotFound() {
  return (
    <CatalogPageShell narrow>
      <CatalogPageHeader
        kicker="404"
        title="Page not found"
        lede="That URL is not in the catalog. Search or browse to find a truck."
      />
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Link
          href="/"
          className={dsCn(
            "inline-flex min-h-11 items-center justify-center rounded-ds-md bg-ds-ink px-4 text-ds-body font-medium text-ds-surface hover:bg-ds-muted",
            dsFocusRing,
          )}
        >
          Home
        </Link>
        <Link
          href="/browse"
          className={dsCn(
            "inline-flex min-h-11 items-center justify-center rounded-ds-md border border-ds-line bg-ds-surface px-4 text-ds-body font-medium text-ds-ink hover:bg-ds-surface-soft",
            dsFocusRing,
          )}
        >
          Browse trucks
        </Link>
      </div>
    </CatalogPageShell>
  );
}