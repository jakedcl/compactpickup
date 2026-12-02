"use client";

import { useRef, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import SanityImage from "@/components/SanityImage";
import {
  highlightSearchText,
  truckSuggestionMeta,
} from "@/lib/catalog-search-ui";
import type { SearchSuggestion } from "@/lib/catalog";
import {
  FIND_SUGGESTION_TAP_SLOP_PX,
  pointerMovedBeyondTapSlop,
} from "@/lib/find-search-gesture";
import { dsCn } from "@/components/ui/ds-cn";
import { dsFocusRing } from "@/components/ui/ds-focus";

let suggestionPresses = 0;

function filterSuggestionHint(detail: string): string {
  switch (detail) {
    case "Engine":
      return "Show every truck with this engine";
    case "Make":
      return "Browse every truck from this maker";
    case "Drive":
      return "Filter by drivetrain";
    case "Years":
      return "Filter by decade";
    default:
      return `Search · ${detail}`;
  }
}

export function suggestionPressing() {
  return suggestionPresses > 0;
}

function SuggestionOption({
  suggestion,
  index,
  listId,
  activeIndex,
  query,
  onPick,
  onHover,
}: {
  suggestion: SearchSuggestion;
  index: number;
  listId: string;
  activeIndex: number;
  query: string;
  onPick: (suggestion: SearchSuggestion) => void;
  onHover?: (index: number) => void;
}) {
  const lock = useRef(false);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const scrollDrag = useRef(false);
  const touchPicked = useRef(false);

  const label =
    suggestion.kind === "truck"
      ? suggestion.truck.title
      : `${suggestion.detail}: ${suggestion.label}`;
  const detail =
    suggestion.kind === "truck"
      ? truckSuggestionMeta(suggestion.truck, query)
      : filterSuggestionHint(suggestion.detail);

  function commitPick() {
    if (lock.current) return;
    lock.current = true;
    suggestionPresses += 1;
    onPick(suggestion);
    window.setTimeout(() => {
      lock.current = false;
      suggestionPresses = Math.max(0, suggestionPresses - 1);
    }, 700);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.pointerType === "mouse") event.preventDefault();
    pointerStart.current = { x: event.clientX, y: event.clientY };
    scrollDrag.current = false;
    touchPicked.current = false;
  }

  function onPointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    if (!pointerStart.current) return;
    const dx = event.clientX - pointerStart.current.x;
    const dy = event.clientY - pointerStart.current.y;
    if (pointerMovedBeyondTapSlop(dx, dy, FIND_SUGGESTION_TAP_SLOP_PX)) scrollDrag.current = true;
  }

  function onPointerUp(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "mouse") {
      pointerStart.current = null;
      scrollDrag.current = false;
      return;
    }
    const shouldPick = pointerStart.current && !scrollDrag.current;
    pointerStart.current = null;
    scrollDrag.current = false;
    if (!shouldPick) return;
    touchPicked.current = true;
    event.preventDefault();
    event.stopPropagation();
    commitPick();
  }

  function onPointerCancel() {
    pointerStart.current = null;
    scrollDrag.current = false;
  }

  function onClick(event: ReactMouseEvent<HTMLButtonElement>) {
    if (touchPicked.current) {
      touchPicked.current = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (event.detail === 0) return;
    event.preventDefault();
    event.stopPropagation();
    commitPick();
  }

  const selected = index === activeIndex;

  return (
    <li role="presentation">
      <button
        type="button"
        id={`${listId}-${suggestion.id}`}
        role="option"
        aria-selected={selected}
        className={dsCn(
          "flex min-h-11 w-full items-center gap-3 rounded-ds-md px-2 py-1.5 text-left",
          dsFocusRing,
          selected ? "bg-ds-surface-soft" : "hover:bg-ds-surface-soft",
        )}
        onMouseEnter={() => onHover?.(index)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClick={onClick}
      >
        {suggestion.kind === "truck" ? (
          <span className="relative h-10 w-[52px] shrink-0 overflow-hidden rounded-ds-sm bg-ds-surface-soft">
            {suggestion.truck.image ? (
              <SanityImage
                image={suggestion.truck.image}
                alt=""
                sizes="52px"
                fill
                cropRatio={0.75}
                className="object-cover"
              />
            ) : (
              <span className="flex h-full items-center justify-center text-ds-meta text-ds-muted">
                —
              </span>
            )}
          </span>
        ) : (
          <span className="flex h-10 w-[52px] shrink-0 items-center justify-center rounded-ds-sm bg-ds-surface-soft text-ds-muted">
            <SearchGlyph className="h-[18px] w-[18px]" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-ds-body font-medium text-ds-ink">
            {highlightSearchText(label, query)}
          </span>
          {detail ? (
            <span className="mt-0.5 block truncate text-ds-meta text-ds-muted">
              {suggestion.kind === "truck"
                ? highlightSearchText(detail, query)
                : highlightSearchText(detail, query)}
            </span>
          ) : null}
        </span>
      </button>
    </li>
  );
}

function SectionLabel({ children }: { children: string }) {
  return (
    <li
      role="presentation"
      className="px-3 pb-1 pt-2 text-ds-meta font-medium uppercase tracking-wide text-ds-muted"
    >
      {children}
    </li>
  );
}

export function CatalogSearchSuggestOptions({
  suggestions,
  listId,
  activeIndex = 0,
  query,
  onPick,
  onHover,
}: {
  suggestions: SearchSuggestion[];
  listId: string;
  activeIndex?: number;
  query: string;
  onPick: (suggestion: SearchSuggestion) => void;
  onHover?: (index: number) => void;
}) {
  if (!suggestions.length) return null;

  const trucks = suggestions.filter((s) => s.kind === "truck");
  const filters = suggestions.filter((s) => s.kind === "search");
  const truckIndexOffset = 0;
  const filterIndexOffset = trucks.length;

  return (
    <>
      {trucks.length > 0 ? (
        <>
          <SectionLabel>Models</SectionLabel>
          {trucks.map((suggestion, offset) => (
            <SuggestionOption
              key={suggestion.id}
              suggestion={suggestion}
              index={truckIndexOffset + offset}
              listId={listId}
              activeIndex={activeIndex}
              query={query}
              onPick={onPick}
              onHover={onHover}
            />
          ))}
        </>
      ) : null}
      {filters.length > 0 ? (
        <>
          <SectionLabel>Filters</SectionLabel>
          {filters.map((suggestion, offset) => (
            <SuggestionOption
              key={suggestion.id}
              suggestion={suggestion}
              index={filterIndexOffset + offset}
              listId={listId}
              activeIndex={activeIndex}
              query={query}
              onPick={onPick}
              onHover={onHover}
            />
          ))}
        </>
      ) : null}
    </>
  );
}

export default function CatalogSearchSuggest(props: {
  suggestions: SearchSuggestion[];
  listId: string;
  activeIndex?: number;
  query: string;
  onPick: (suggestion: SearchSuggestion) => void;
  onHover?: (index: number) => void;
}) {
  if (!props.suggestions.length) return null;
  return (
    <ul id={props.listId} className="m-0 list-none p-0" role="listbox">
      <CatalogSearchSuggestOptions {...props} />
    </ul>
  );
}

export function SearchGlyph({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}