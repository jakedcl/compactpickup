'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useTransition,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { CatalogTruckCard } from '@/components/catalog/CatalogTruckCard'
import { BrowseFilterDropdown } from '@/components/browse/BrowseFilterDropdown'
import { BrowseTruckTable } from '@/components/browse/BrowseTruckTable'
import { BrowseViewToggle } from '@/components/browse/BrowseViewToggle'
import { CatalogSearchSuggestOptions, SearchGlyph, suggestionPressing } from '@/components/CatalogSearchSuggest'
import { SearchScanLink } from '@/components/SearchScanLink'
import {
  BottomSheet,
  Button,
  Chip,
  SearchBox,
  TapeTag,
} from '@/components/ui/ds-index'
import { dsCn } from '@/components/ui/ds-cn'
import { readBrowseView, withBrowseViewQuery, type BrowseView } from '@/lib/browseView'
import { scrollMobileFindFieldToTop } from '@/lib/find-search-focus'
import { countForFilterOption } from '@/lib/filter-counts'
import {
  decadeLabel,
  filterChoices,
  filterTrucks,
  filtersToQuery,
  readFilters,
  searchSuggestions,
  type CatalogTruck,
  type SearchSuggestion,
  type TruckFilters,
} from '@/lib/catalog'

function toggleValue(values: string[], value: string): string[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
}

function FilterChipGroup({
  legend,
  options,
  selected,
  dimension,
  filters,
  trucks,
  onToggle,
}: {
  legend: string
  options: Array<{ value: string; label: string }>
  selected: string[]
  dimension: keyof Omit<TruckFilters, 'q'>
  filters: TruckFilters
  trucks: CatalogTruck[]
  onToggle: (value: string) => void
}) {
  if (!options.length) return null
  return (
    <fieldset className="mb-5 border-0 p-0">
      <legend className="mb-2 text-ds-meta font-semibold text-ds-ink">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const on = selected.includes(option.value)
          const count = countForFilterOption(trucks, filters, dimension, option.value)
          return (
            <Chip
              key={option.value}
              variant={on ? 'selected' : 'default'}
              count={count}
              onClick={() => onToggle(option.value)}
            >
              {option.label}
            </Chip>
          )
        })}
      </div>
    </fieldset>
  )
}

export default function BrowseDeck({ trucks }: { trucks: CatalogTruck[] }) {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const listId = useId()
  const filters = useMemo(() => readFilters(params), [params])
  const view = useMemo(() => readBrowseView(params), [params])
  const [q, setQ] = useState(filters.q)
  const [sheet, setSheet] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [staggerGrid, setStaggerGrid] = useState(true)
  const [suggestOpen, setSuggestOpen] = useState(false)
  const [activeSug, setActiveSug] = useState(0)
  const skipQuery = useRef(false)
  const queryTimer = useRef<number | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const choices = useMemo(() => filterChoices(trucks), [trucks])
  const applied = useMemo(() => ({ ...filters, q }), [filters, q])
  const results = useMemo(() => filterTrucks(trucks, applied), [trucks, applied])
  const suggestions = useMemo(() => (q.trim() ? searchSuggestions(trucks, q) : []), [trucks, q])
  const showSuggest = suggestOpen && q.trim().length > 0
  const selectedCount =
    filters.maker.length +
    filters.decade.length +
    filters.drive.length +
    filters.engine.length +
    filters.market.length +
    filters.gear.length

  useEffect(() => {
    setQ(filters.q)
  }, [filters.q])

  useEffect(() => {
    setActiveSug(0)
  }, [q])

  useEffect(() => {
    if (skipQuery.current) {
      skipQuery.current = false
      return
    }
    const current = readFilters(params)
    if (q.trim() === current.q.trim()) return
    queryTimer.current = window.setTimeout(() => {
      queryTimer.current = null
      const latest = readFilters(new URLSearchParams(window.location.search))
      router.replace(
        `${pathname}${withBrowseViewQuery(filtersToQuery({ ...latest, q }), readBrowseView(params))}`,
        { scroll: false },
      )
    }, 180)
    return () => {
      if (queryTimer.current) {
        window.clearTimeout(queryTimer.current)
        queryTimer.current = null
      }
    }
  }, [q, params, pathname, router])

  function write(next: TruckFilters, layout: BrowseView = view) {
    startTransition(() => {
      router.replace(`${pathname}${withBrowseViewQuery(filtersToQuery(next), layout)}`, { scroll: false })
    })
  }

  function setBrowseView(nextView: BrowseView) {
    const latest = readFilters(new URLSearchParams(window.location.search))
    write({ ...latest, q }, nextView)
  }

  function flip(key: keyof Omit<TruckFilters, 'q'>, value: string) {
    write({ ...filters, q, [key]: toggleValue(filters[key], value) })
  }

  function clearDimension(key: keyof Omit<TruckFilters, 'q'>) {
    write({ ...filters, q, [key]: [] })
  }

  function clearAll() {
    skipQuery.current = true
    setQ('')
    router.replace(`${pathname}${withBrowseViewQuery('', view)}`, { scroll: false })
  }

  function commitQuery(nextQ: string, hold: boolean) {
    if (queryTimer.current) {
      window.clearTimeout(queryTimer.current)
      queryTimer.current = null
    }
    const latest = readFilters(new URLSearchParams(window.location.search))
    if (nextQ.trim() === latest.q.trim()) return
    if (hold) skipQuery.current = true
    router.replace(
      `${pathname}${withBrowseViewQuery(filtersToQuery({ ...latest, q: nextQ }), readBrowseView(params))}`,
      { scroll: false },
    )
  }

  function commitSearch(event?: { preventDefault: () => void }) {
    event?.preventDefault()
    searchRef.current?.blur()
    setSuggestOpen(false)
    commitQuery(q, false)
  }

  function pickSuggestion(suggestion: SearchSuggestion) {
    searchRef.current?.blur()
    setSuggestOpen(false)
    if (suggestion.kind === 'truck') {
      router.push(suggestion.truck.href)
      return
    }
    setQ(suggestion.query)
    commitQuery(suggestion.query, true)
  }

  function onInputKey(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveSug((index) => Math.min(index + 1, Math.max(suggestions.length - 1, 0)))
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveSug((index) => Math.max(index - 1, 0))
    }
    if (event.key === 'Enter') {
      const hit = suggestions[activeSug]
      if (hit) {
        event.preventDefault()
        pickSuggestion(hit)
      } else {
        commitSearch(event)
      }
    }
    if (event.key === 'Escape') setSuggestOpen(false)
  }

  const countLabel = results.length === 1 ? '1 truck' : `${results.length} trucks`
  const activeId = suggestions[activeSug] ? `${listId}-${suggestions[activeSug].id}` : undefined
  const resultKey = useMemo(() => filtersToQuery(filters), [filters])

  useEffect(() => {
    if (!staggerGrid || results.length === 0) return undefined
    const id = window.setTimeout(() => setStaggerGrid(false), 400)
    return () => window.clearTimeout(id)
  }, [staggerGrid, results.length])

  const activeChips: Array<{ key: keyof Omit<TruckFilters, 'q'>; value: string; label: string }> = []
  for (const slug of filters.maker) {
    const maker = choices.makers.find((m) => m.slug === slug)
    activeChips.push({ key: 'maker', value: slug, label: maker?.name ?? slug })
  }
  for (const decade of filters.decade) {
    activeChips.push({ key: 'decade', value: decade, label: decadeLabel(Number(decade)) })
  }
  for (const drive of filters.drive) activeChips.push({ key: 'drive', value: drive, label: drive })
  for (const engine of filters.engine) activeChips.push({ key: 'engine', value: engine, label: engine })
  for (const market of filters.market) activeChips.push({ key: 'market', value: market, label: market })
  for (const gear of filters.gear) activeChips.push({ key: 'gear', value: gear, label: gear })

  return (
    <main className="font-ds-sans text-ds-ink">
      <div className="mx-auto max-w-[1240px] px-4 md:px-8">
        <header className="pb-2 pt-6 md:pt-8">
          <TapeTag variant="kicker" className="mb-3">
            Catalog
          </TapeTag>
          <h1 className="text-ds-h1 font-semibold tracking-tight">Browse trucks</h1>
          <p className="mt-1 text-ds-body text-ds-muted">
            {trucks.length === 1 ? '1 compact or mid-size pickup' : `${trucks.length} compact and mid-size pickups`}, filtered your way.
          </p>
        </header>
      </div>

      <div className="sticky top-[60px] z-[var(--z-ds-sticky)] border-b border-ds-line bg-ds-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-2 px-4 py-3 md:flex-row md:flex-wrap md:items-center md:px-8">
          <div className="relative min-w-0 w-full md:min-w-[220px] md:flex-1 md:max-w-[280px]">
            <SearchGlyph className="pointer-events-none absolute left-3 top-1/2 z-10 h-[18px] w-[18px] -translate-y-1/2 text-ds-muted" />
            <SearchBox
              inputRef={searchRef}
              id="truck-search"
              listId={listId}
              label="Search"
              placeholder="Hilux, 4x4, 22R"
              autoComplete="off"
              enterKeyHint="search"
              value={q}
              suggestionsOpen={showSuggest}
              activeDescendant={activeId}
              className="[&_input]:min-h-11 [&_input]:pl-10 [&_ul]:left-0 [&_ul]:right-0"
              trailing={<SearchScanLink />}
              onValueChange={setQ}
              onSuggestionsOpenChange={setSuggestOpen}
              onFocus={(event) => {
                setSheet(false)
                setSuggestOpen(true)
                scrollMobileFindFieldToTop(event.currentTarget)
              }}
              onBlur={() => {
                window.setTimeout(() => {
                  if (suggestionPressing()) return
                  setSuggestOpen(false)
                }, 0)
              }}
              onKeyDown={onInputKey}
              suggestions={
                showSuggest ? (
                  suggestions.length === 0 ? (
                    <li role="presentation" className="px-3 py-2 text-ds-body text-ds-muted">
                      No trucks match.
                    </li>
                  ) : (
                    <CatalogSearchSuggestOptions
                      listId={listId}
                      suggestions={suggestions}
                      activeIndex={activeSug}
                      query={q}
                      onPick={pickSuggestion}
                      onHover={setActiveSug}
                    />
                  )
                ) : undefined
              }
            />
          </div>

          <div className="flex items-center gap-2 md:contents">
            <Button
              type="button"
              variant="secondary"
              size="md"
              className="md:hidden"
              aria-expanded={sheet}
              aria-haspopup="dialog"
              onClick={() => setSheet(true)}
            >
              {selectedCount ? `Filters · ${selectedCount}` : 'Filters'}
            </Button>

            <div className="hidden md:contents">
              <BrowseFilterDropdown
                label="Maker"
                dimension="maker"
                options={choices.makers.map((m) => ({ value: m.slug, label: m.name }))}
                selected={filters.maker}
                filters={applied}
                trucks={trucks}
                onToggle={(value) => flip('maker', value)}
                onClearDimension={() => clearDimension('maker')}
              />
              <BrowseFilterDropdown
                label="Decade"
                dimension="decade"
                options={choices.decades.map((d) => ({ value: String(d), label: decadeLabel(d) }))}
                selected={filters.decade}
                filters={applied}
                trucks={trucks}
                onToggle={(value) => flip('decade', value)}
                onClearDimension={() => clearDimension('decade')}
              />
              <BrowseFilterDropdown
                label="Drivetrain"
                dimension="drive"
                options={choices.drives.map((d) => ({ value: d, label: d }))}
                selected={filters.drive}
                filters={applied}
                trucks={trucks}
                onToggle={(value) => flip('drive', value)}
                onClearDimension={() => clearDimension('drive')}
              />
              <BrowseFilterDropdown
                label="Engine"
                dimension="engine"
                options={choices.engines.map((e) => ({ value: e, label: e }))}
                selected={filters.engine}
                filters={applied}
                trucks={trucks}
                onToggle={(value) => flip('engine', value)}
                onClearDimension={() => clearDimension('engine')}
              />
              <BrowseFilterDropdown
                label="Market"
                dimension="market"
                options={choices.markets.map((m) => ({ value: m, label: m }))}
                selected={filters.market}
                filters={applied}
                trucks={trucks}
                onToggle={(value) => flip('market', value)}
                onClearDimension={() => clearDimension('market')}
              />
              <BrowseFilterDropdown
                label="Transmission"
                dimension="gear"
                options={choices.gears.map((g) => ({ value: g, label: g }))}
                selected={filters.gear}
                filters={applied}
                trucks={trucks}
                onToggle={(value) => flip('gear', value)}
                onClearDimension={() => clearDimension('gear')}
              />
            </div>
            <BrowseViewToggle value={view} onChange={setBrowseView} className="ml-auto shrink-0" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] px-4 pb-12 pt-4 md:px-8">
        {activeChips.length > 0 ? (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={`${chip.key}-${chip.value}`}
                type="button"
                aria-label={`Remove filter ${chip.label}`}
                className="st-chip-button ds-chip-enter inline-flex min-h-[44px] items-center rounded-ds-sm focus-visible:ring-2 focus-visible:ring-ds-accent focus-visible:ring-offset-2"
                onClick={() => flip(chip.key, chip.value)}
              >
                <TapeTag variant="chip" shape={chip.key === 'decade' ? 'b' : 'a'}>
                  {chip.label} ×
                </TapeTag>
              </button>
            ))}
            <button
              type="button"
              className="min-h-11 px-2 text-ds-body text-ds-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-accent"
              onClick={clearAll}
            >
              Clear all
            </button>
          </div>
        ) : null}

        <p className="mb-3 text-ds-body text-ds-muted md:text-right" aria-live="polite">
          <span key={resultKey} className="ds-fade-swap-item inline-block font-semibold text-ds-ink">
            {countLabel}
          </span>
        </p>

        {trucks.length === 0 ? (
          <p className="text-ds-body text-ds-muted">No trucks in the catalog.</p>
        ) : results.length === 0 ? (
          <div className="rounded-ds-md border border-ds-line bg-ds-surface-soft px-4 py-8 text-center">
            <TapeTag variant="kicker" className="mb-3">
              No matches
            </TapeTag>
            <p className="text-ds-body text-ds-muted">No trucks match these filters.</p>
            <Button type="button" variant="secondary" className="mt-4" onClick={clearAll}>
              Clear filters
            </Button>
          </div>
        ) : (
          <div className={dsCn(isPending && 'ds-results-pending')} style={{ minHeight: '12rem' }}>
            {view === 'table' ? (
              <div key="table" className="ds-view-layer">
                <BrowseTruckTable trucks={results} />
              </div>
            ) : (
              <ul
                key={resultKey}
                className={dsCn(
                  'm-0 grid list-none grid-cols-2 gap-[var(--space-ds-card-gap)] p-0 md:grid-cols-4',
                  staggerGrid ? 'ds-stagger' : '',
                )}
              >
                {results.map((truck, index) => (
                  <li key={truck.id} className={!staggerGrid ? 'ds-fade-swap-item' : undefined}>
                    <CatalogTruckCard truck={truck} priority={index < 4} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="Filters">
        <FilterChipGroup
          legend="Manufacturer"
          dimension="maker"
          selected={filters.maker}
          filters={applied}
          trucks={trucks}
          onToggle={(value) => flip('maker', value)}
          options={choices.makers.map((m) => ({ value: m.slug, label: m.name }))}
        />
        <FilterChipGroup
          legend="Decade"
          dimension="decade"
          selected={filters.decade}
          filters={applied}
          trucks={trucks}
          onToggle={(value) => flip('decade', value)}
          options={choices.decades.map((d) => ({ value: String(d), label: decadeLabel(d) }))}
        />
        <FilterChipGroup
          legend="Drivetrain"
          dimension="drive"
          selected={filters.drive}
          filters={applied}
          trucks={trucks}
          onToggle={(value) => flip('drive', value)}
          options={choices.drives.map((d) => ({ value: d, label: d }))}
        />
        <FilterChipGroup
          legend="Engine"
          dimension="engine"
          selected={filters.engine}
          filters={applied}
          trucks={trucks}
          onToggle={(value) => flip('engine', value)}
          options={choices.engines.map((e) => ({ value: e, label: e }))}
        />
        <FilterChipGroup
          legend="Sold in"
          dimension="market"
          selected={filters.market}
          filters={applied}
          trucks={trucks}
          onToggle={(value) => flip('market', value)}
          options={choices.markets.map((m) => ({ value: m, label: m }))}
        />
        <FilterChipGroup
          legend="Transmission"
          dimension="gear"
          selected={filters.gear}
          filters={applied}
          trucks={trucks}
          onToggle={(value) => flip('gear', value)}
          options={choices.gears.map((g) => ({ value: g, label: g }))}
        />
        <Button
          type="button"
          variant="primary"
          fullWidth
          className="mt-2"
          onClick={() => setSheet(false)}
        >
          Show {results.length} {results.length === 1 ? 'truck' : 'trucks'}
        </Button>
      </BottomSheet>
    </main>
  )
}