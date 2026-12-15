"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { CatalogSearchSuggestOptions, SearchGlyph } from "@/components/CatalogSearchSuggest";
import { SearchScanLink } from "@/components/SearchScanLink";
import { Button, Dialog, SearchBox } from "@/components/ui/ds-index";
import {
  EMPTY_FILTERS,
  filtersToQuery,
  searchSuggestions,
  suggestionHref,
  type CatalogTruck,
  type SearchSuggestion,
} from "@/lib/catalog";
import { scrollMobileFindFieldToTop } from "@/lib/find-search-focus";

let catalogPromise: Promise<CatalogTruck[]> | null = null;

function loadCatalog(): Promise<CatalogTruck[]> {
  if (!catalogPromise) {
    catalogPromise = fetch("/api/catalog")
      .then(async (response) => {
        if (!response.ok) throw new Error("catalog");
        return response.json() as Promise<CatalogTruck[]>;
      })
      .catch((error) => {
        catalogPromise = null;
        throw error;
      });
  }
  return catalogPromise;
}

function typingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
}

export default function GlobalSearch() {
  const pathname = usePathname();
  const router = useRouter();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [trucks, setTrucks] = useState<CatalogTruck[] | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [attempt, setAttempt] = useState(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const openFind = () => {
      if (window.location.pathname === "/browse") {
        document.getElementById("truck-search")?.focus();
        return;
      }
      setOpen(true);
    };
    window.addEventListener("cp-open-search", openFind);
    return () => window.removeEventListener("cp-open-search", openFind);
  }, []);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !typingTarget(event.target)
      ) {
        if (window.location.pathname === "/game") return;
        event.preventDefault();
        if (window.location.pathname === "/browse") {
          document.getElementById("truck-search")?.focus();
          return;
        }
        setOpen(true);
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    if (!open || trucks) return;
    let cancelled = false;
    setStatus("loading");
    loadCatalog()
      .then((rows) => {
        if (cancelled) return;
        setTrucks(rows);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [open, trucks, attempt]);

  const suggestions = useMemo(() => {
    if (!trucks || !q.trim()) return [];
    return searchSuggestions(trucks, q, 8);
  }, [trucks, q]);

  useEffect(() => {
    setActive(0);
  }, [q]);

  function retry() {
    catalogPromise = null;
    setTrucks(null);
    setStatus("idle");
    setAttempt((value) => value + 1);
  }

  function close() {
    setOpen(false);
  }

  function go(href: string) {
    inputRef.current?.blur();
    close();
    router.push(href);
  }

  function pick(suggestion: SearchSuggestion) {
    go(suggestionHref(suggestion));
  }

  function onInputKey(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, Math.max(suggestions.length - 1, 0)));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    }
    if (event.key === "Enter") {
      event.preventDefault();
      const hit = suggestions[active];
      if (hit) pick(hit);
      else go(`/browse${filtersToQuery({ ...EMPTY_FILTERS, q })}`);
    }
  }

  const browseHref = `/browse${filtersToQuery({ ...EMPTY_FILTERS, q })}`;
  const showList = status === "ready" && q.trim().length > 0 && suggestions.length > 0;
  const activeId = suggestions[active] ? `${listId}-${suggestions[active].id}` : undefined;

  if (!open) return null;

  return (
    <Dialog
      open
      onClose={close}
      title="Find a truck"
      hideFooter
      className="w-[min(100%-2rem,40rem)] max-w-2xl"
    >
      <div className="space-y-3" data-global-search="panel">
        <label htmlFor={`${listId}-input`} className="sr-only">
          Search trucks, engines, and years
        </label>
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <SearchGlyph className="pointer-events-none absolute left-3 top-1/2 z-10 h-[18px] w-[18px] -translate-y-1/2 text-ds-muted" />
            <SearchBox
              inputRef={inputRef}
              inputDataAttrs={{ "data-global-search": "input" }}
              id={`${listId}-input`}
              listId={listId}
              label="Search trucks, engines, and years"
              placeholder="Hilux, 4x4, 22R"
              value={q}
              suggestionsOpen={showList}
              activeDescendant={activeId}
              className="[&_input]:min-h-11 [&_input]:pl-10 [&_ul]:max-h-64"
              trailing={<SearchScanLink />}
              onValueChange={setQ}
              onFocus={(event) => scrollMobileFindFieldToTop(event.currentTarget)}
              onKeyDown={onInputKey}
              suggestions={
                showList ? (
                  <CatalogSearchSuggestOptions
                    listId={listId}
                    suggestions={suggestions}
                    activeIndex={active}
                    query={q}
                    onPick={pick}
                    onHover={setActive}
                  />
                ) : undefined
              }
            />
          </div>
          <Button
            type="button"
            variant="primary"
            className="shrink-0"
            onClick={() => {
              const hit = suggestions[active];
              if (hit) pick(hit);
              else go(browseHref);
            }}
          >
            Search
          </Button>
        </div>

        {status === "loading" || status === "idle" ? (
          <p className="text-ds-body text-ds-muted">Loading trucks…</p>
        ) : null}
        {status === "error" ? (
          <p className="text-ds-body text-ds-muted">
            Could not load the catalog.{" "}
            <button type="button" className="text-ds-accent underline" onClick={retry}>
              Retry
            </button>
          </p>
        ) : null}
        {status === "ready" && !q.trim() ? (
          <p className="text-ds-body text-ds-muted">Search trucks, engines, makers, and years.</p>
        ) : null}
        {status === "ready" && q.trim() && suggestions.length === 0 ? (
          <p className="text-ds-body text-ds-muted">No trucks match.</p>
        ) : null}

        {status === "ready" && q.trim() ? (
          <Link
            href={browseHref}
            className="inline-block text-ds-body text-ds-accent hover:underline"
            onClick={(event) => {
              event.preventDefault();
              go(browseHref);
            }}
          >
            See all matches in Browse
          </Link>
        ) : null}
      </div>
    </Dialog>
  );
}

export function openGlobalSearch() {
  window.dispatchEvent(new CustomEvent("cp-open-search"));
}