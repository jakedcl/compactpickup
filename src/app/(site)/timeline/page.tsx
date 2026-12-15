import type { Metadata } from "next";
import { CatalogPageHeader, CatalogPageShell } from "@/components/catalog/CatalogPageShell";
import TruckTimelineCard, { type TimelineTruck } from "@/components/TruckTimelineCard";
import { Badge } from "@/components/ui/ds-index";
import { getTimelineTrucks } from "@/lib/getContent";
import { buildShareMetadata } from "@/lib/metadata";
import { truckSortYear } from "@/lib/truckDisplay";

export const revalidate = 3600;

export const metadata: Metadata = buildShareMetadata({
  title: "Timeline · Compact Pickup",
  description: "Every truck with a still, in the order they showed up.",
  path: "/timeline",
});

function decadeLabel(truck: TimelineTruck): string {
  const firstYear = truckSortYear(truck);
  if (firstYear === 9999) return "Unknown";
  return `${Math.floor(firstYear / 10) * 10}s`;
}

function groupTimeline(data: TimelineTruck[]) {
  const sorted = [...data].sort(
    (a, b) => truckSortYear(a) - truckSortYear(b) || a.title.localeCompare(b.title),
  );
  const grouped = sorted.reduce((acc: { [key: string]: TimelineTruck[] }, truck) => {
    const decade = decadeLabel(truck);
    if (!acc[decade]) acc[decade] = [];
    acc[decade].push(truck);
    return acc;
  }, {});

  return Object.entries(grouped)
    .map(([decade, trucks]) => ({ decade, trucks }))
    .sort((a, b) => a.decade.localeCompare(b.decade));
}

export default async function TimelinePage() {
  let trucks: TimelineTruck[] = [];
  let failed = false;
  try {
    trucks = await getTimelineTrucks();
  } catch {
    failed = true;
  }

  const timelineData = failed ? [] : groupTimeline(trucks);

  return (
    <CatalogPageShell>
      <CatalogPageHeader
        kicker="Catalog"
        title="Timeline"
        lede="Every truck with a still, in the order they showed up."
      />
      {failed ? (
        <p className="rounded-ds-md border border-ds-line bg-ds-danger-soft px-4 py-3 text-ds-body text-ds-danger" role="alert">
          Could not load the timeline. Try again later.
        </p>
      ) : null}
      {!failed && timelineData.length === 0 ? (
        <p className="text-ds-body text-ds-muted">No trucks in the timeline yet.</p>
      ) : null}
      {timelineData.map((group, index) => (
        <section
          key={group.decade}
          className="ds-timeline-row mb-10 last:mb-0"
          style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
          aria-labelledby={`decade-${group.decade}`}
        >
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <h2 id={`decade-${group.decade}`} className="text-ds-h2 font-semibold tracking-tight text-ds-ink">
              {group.decade}
            </h2>
            <Badge tone="neutral">{group.trucks.length}</Badge>
          </div>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-4">
            {group.trucks.map((truck) => (
              <li key={truck._id} className="min-w-0">
                <TruckTimelineCard truck={truck} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </CatalogPageShell>
  );
}