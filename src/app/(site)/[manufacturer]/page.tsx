import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogPageHeader, CatalogPageShell } from "@/components/catalog/CatalogPageShell";
import ManufacturerProfile from "@/components/ManufacturerProfile";
import { Badge } from "@/components/ui/ds-index";
import { dsCn } from "@/components/ui/ds-cn";
import { dsFocusRing } from "@/components/ui/ds-focus";
import {
  getManufacturerBySlug,
  getManufacturerParams,
  getTrucksForManufacturer,
  type ManufacturerRecord,
} from "@/lib/getContent";
import { modelTitle } from "@/lib/makes";
import { buildShareMetadata } from "@/lib/metadata";
import { cleanText, formatProduction } from "@/lib/truckDisplay";

export const revalidate = 3600;

type Props = {
  params: Promise<{ manufacturer: string }>;
};

export async function generateStaticParams() {
  try {
    return await getManufacturerParams();
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { manufacturer: slug } = await params;
  try {
    const manufacturer = await getManufacturerBySlug(slug);
    if (!manufacturer) {
      return {
        title: "Page not found · Compact Pickup",
        description: "That page is not in the catalog.",
      };
    }
    const description = cleanText(manufacturer.description);
    const title = `${manufacturer.name} · Compact Pickup`;
    return buildShareMetadata({
      title,
      description,
      path: `/${slug}`,
    });
  } catch {
    return {};
  }
}

function loadError() {
  return (
    <CatalogPageShell narrow>
      <CatalogPageHeader kicker="Error" title="Could not load this maker" />
      <Link
        href="/"
        className={dsCn(
          "inline-flex min-h-11 items-center justify-center rounded-ds-md border border-ds-line bg-ds-surface px-4 text-ds-body font-medium text-ds-ink hover:bg-ds-surface-soft",
          dsFocusRing,
        )}
      >
        Back home
      </Link>
    </CatalogPageShell>
  );
}

function yearsForModel(model: {
  yearRange?: string | null;
  productionStart?: number | null;
  productionEnd?: number | null;
}): string {
  return (
    model.yearRange?.trim() ||
    formatProduction(model.productionStart, model.productionEnd) ||
    ""
  );
}

export default async function ManufacturerPage({ params }: Props) {
  const { manufacturer: slug } = await params;

  let manufacturer: ManufacturerRecord | null;
  try {
    manufacturer = await getManufacturerBySlug(slug);
  } catch {
    return loadError();
  }
  if (!manufacturer) notFound();

  let truckModels;
  try {
    truckModels = await getTrucksForManufacturer(manufacturer);
  } catch {
    return loadError();
  }

  return (
    <CatalogPageShell>
      <CatalogPageHeader kicker="Manufacturer" title={manufacturer.name} />
      <ManufacturerProfile manufacturer={manufacturer} />
      <section aria-labelledby="maker-models-heading">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="maker-models-heading" className="text-ds-h2 font-semibold tracking-tight text-ds-ink">
            Models
          </h2>
          {truckModels.length > 0 ? (
            <Badge tone="neutral">{truckModels.length} trucks</Badge>
          ) : null}
        </div>
        {truckModels.length > 0 ? (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {truckModels.map((model) => {
              const href = `/${model.manufacturer?.slug?.current || slug}/${model.slug.current}`;
              const years = yearsForModel(model);
              return (
                <li key={model._id}>
                  <Link
                    href={href}
                    className={dsCn(
                      "st-card group flex min-h-11 flex-col justify-center rounded-ds-md border border-ds-line bg-ds-surface p-4 shadow-ds-card hover:border-ds-muted hover:bg-ds-surface-soft",
                      dsFocusRing,
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-ds-h2 font-semibold tracking-tight text-ds-ink">
                        {modelTitle(model.manufacturer?.name, model.title)}
                      </span>
                      <span
                        aria-hidden
                        className="text-ds-muted motion-safe:transition-transform motion-safe:duration-[var(--duration-ds-fast)] group-hover:translate-x-0.5"
                      >
                        →
                      </span>
                    </span>
                    {years ? (
                      <span className="mt-1 font-ds-mono text-ds-meta text-ds-muted">{years}</span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="rounded-ds-md border border-ds-line bg-ds-surface-soft p-6">
            <p className="text-ds-body text-ds-muted">No models for {manufacturer.name} yet.</p>
            <Link
              href="/studio"
              className={dsCn(
                "mt-4 inline-flex min-h-11 items-center justify-center rounded-ds-md border border-ds-line bg-ds-surface px-4 text-ds-body font-medium text-ds-ink hover:bg-ds-surface-soft",
                dsFocusRing,
              )}
            >
              Open Studio
            </Link>
          </div>
        )}
      </section>
    </CatalogPageShell>
  );
}