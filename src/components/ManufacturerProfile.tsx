import SanityImage from "@/components/SanityImage";
import { Panel } from "@/components/ui/ds-index";
import { dsCn } from "@/components/ui/ds-cn";
import { dsFocusRing } from "@/components/ui/ds-focus";
import { cleanText } from "@/lib/truckDisplay";
import type { SanityImageValue } from "@/lib/sanityImage";

type ManufacturerProfileData = {
  name: string;
  founded?: string | null;
  hq?: string | null;
  country?: string | null;
  website?: string | null;
  description?: string | null;
  compactPickupHistory?: string | null;
  logo?: SanityImageValue | null;
};

function siteLabel(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default function ManufacturerProfile({ manufacturer }: { manufacturer: ManufacturerProfileData }) {
  const description = cleanText(manufacturer.description);
  const history = cleanText(manufacturer.compactPickupHistory);
  const facts = [
    { label: "Founded", value: cleanText(manufacturer.founded) },
    { label: "HQ", value: cleanText(manufacturer.hq) },
    { label: "Country", value: cleanText(manufacturer.country) },
  ].filter((fact) => fact.value);
  const website = cleanText(manufacturer.website);
  const logo = manufacturer.logo?.asset ? manufacturer.logo : null;

  if (!description && !history && !facts.length && !website && !logo) return null;

  return (
    <section className="mb-10">
      <Panel variant="soft" className="p-4 md:p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          {logo?.asset?._ref ? (
            <div className="ds-fade-swap-item flex h-20 w-32 shrink-0 items-center justify-center rounded-ds-md border border-ds-line bg-ds-surface p-3">
              <SanityImage
                image={logo}
                alt={`${manufacturer.name} logo`}
                sizes="128px"
                width={128}
                height={64}
                eager
                className="h-auto max-h-14 w-auto max-w-full object-contain"
              />
            </div>
          ) : null}
          <div className="min-w-0 flex-1">
            {description ? (
              <p className="text-ds-body leading-relaxed text-ds-ink">{description}</p>
            ) : null}
            {(facts.length > 0 || website) && (
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                {facts.map((fact) => (
                  <div key={fact.label} className="rounded-ds-sm border border-ds-line bg-ds-surface px-3 py-2">
                    <dt className="font-ds-mono text-ds-meta font-medium uppercase tracking-wide text-ds-muted">
                      {fact.label}
                    </dt>
                    <dd className="mt-0.5 text-ds-body text-ds-ink">{fact.value}</dd>
                  </div>
                ))}
                {website ? (
                  <div className="rounded-ds-sm border border-ds-line bg-ds-surface px-3 py-2">
                    <dt className="font-ds-mono text-ds-meta font-medium uppercase tracking-wide text-ds-muted">
                      Website
                    </dt>
                    <dd className="mt-0.5 text-ds-body">
                      <a
                        href={website}
                        target="_blank"
                        rel="noreferrer"
                        className={dsCn("text-ds-accent hover:underline", dsFocusRing, "rounded-ds-sm")}
                      >
                        {siteLabel(website)}
                      </a>
                    </dd>
                  </div>
                ) : null}
              </dl>
            )}
            {history ? (
              <p className="mt-4 text-ds-body leading-relaxed text-ds-muted">{history}</p>
            ) : null}
          </div>
        </div>
      </Panel>
    </section>
  );
}