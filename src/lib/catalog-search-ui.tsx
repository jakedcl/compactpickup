import type { ReactNode } from "react";
import { foldSearch, type CatalogTruck, type SearchSuggestion } from "@/lib/catalog";

/** Presentation helpers for global search UI (ranking stays in catalog.ts). */

export function groupSearchSuggestions(suggestions: SearchSuggestion[]) {
  const trucks: SearchSuggestion[] = [];
  const filters: SearchSuggestion[] = [];
  for (const item of suggestions) {
    if (item.kind === "truck") trucks.push(item);
    else filters.push(item);
  }
  return { trucks, filters };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Highlight query tokens inside plain text (mockup yellow mark). */
export function highlightSearchText(text: string, query: string): ReactNode {
  const foldedQuery = foldSearch(query);
  if (!text || foldedQuery.length < 2) return text;

  const tokens = query
    .trim()
    .split(/\s+/)
    .filter((token) => foldSearch(token).length >= 2);
  if (tokens.length === 0) return text;

  const pattern = tokens.map((token) => escapeRegExp(token)).join("|");
  const parts = text.split(new RegExp(`(${pattern})`, "gi"));
  if (parts.length === 1) return text;

  return parts.map((part, index) => {
    const foldedPart = foldSearch(part);
    const hit = tokens.some((token) => foldSearch(token) === foldedPart);
    if (!hit) return part;
    return (
      <mark
        key={`${part}-${index}`}
        className="rounded-sm bg-ds-highlight px-0.5 text-inherit"
      >
        {part}
      </mark>
    );
  });
}

export function truckSuggestionMeta(truck: CatalogTruck, query: string): string {
  const folded = foldSearch(query);
  const matchingEngines =
    folded.length >= 2
      ? truck.engines.filter((engine) => foldSearch(engine).includes(folded))
      : [];
  const parts = [truck.maker, truck.years].filter(Boolean);
  if (matchingEngines.length > 0) {
    parts.push(`Engine ${matchingEngines.join(", ")}`);
  }
  return parts.join(" · ");
}