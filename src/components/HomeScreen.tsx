'use client'

import Link from 'next/link'
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import SanityImage from '@/components/SanityImage'
import { CatalogTruckCard } from '@/components/catalog/CatalogTruckCard'
import { CatalogSearchSuggestOptions, SearchGlyph, suggestionPressing } from '@/components/CatalogSearchSuggest'
import { SearchScanLink } from '@/components/SearchScanLink'
import type { HomeManufacturer } from '@/lib/getContent'
import {
  Button,
  Chip,
  Panel,
  SearchBox,
  Skeleton,
  TapeTag,
  buttonClassName,
} from '@/components/ui/ds-index'
import {
  EMPTY_FILTERS,
  decadeLabel,
  filterChoices,
  filtersToQuery,
  searchSuggestions,
  suggestionHref,
  type CatalogTruck,
  type SearchSuggestion,
} from '@/lib/catalog'
import { filterEligibleStills, randomShuffle, type GameStill } from '@/lib/gameDeck'
import { homeQuickChips, makerTruckCounts, popularCatalogTrucks } from '@/lib/home-hero'
import { HOME_SLIDE_MS } from '@/lib/homeSlideshow'
import { truckStillAlt } from '@/lib/imageAlt'
import { modelTitle } from '@/lib/makes'
import { scrollMobileFindFieldToTop } from '@/lib/find-search-focus'
import { dsCn } from '@/components/ui/ds-cn'
import { prefersReducedMotion } from '@/lib/prefersReducedMotion'

function FeaturedSlideshow({
  stills,
  status,
  index,
  onRetry,
}: {
  stills: GameStill[]
  status: 'loading' | 'ready' | 'error'
  index: number
  onRetry: () => void
}) {
  const slides = stills.filter((still) => still.asset?._ref && still.manufacturerSlug && still.truckSlug)
  const count = Math.max(slides.length, 1)
  const activeIndex = index % count
  const slide = slides[activeIndex]
  const [slideshowMotion, setSlideshowMotion] = useState(false)

  useEffect(() => {
    setSlideshowMotion(!prefersReducedMotion())
  }, [])

  return (
        <section className="mt-[var(--space-ds-section)]" aria-roledescription="carousel" aria-label="Featured trucks">
      {status === 'error' ? (
        <Panel className="text-center">
          <p className="text-ds-body text-ds-muted">Could not load truck photos.</p>
          <Button type="button" variant="secondary" className="mt-3" onClick={onRetry}>
            Retry
          </Button>
        </Panel>
      ) : status === 'loading' ? (
        <Skeleton className="aspect-[16/10] w-full max-w-3xl rounded-ds-lg" />
      ) : slide?.asset?._ref && slide.manufacturerSlug && slide.truckSlug ? (
        <div className="st-print mx-auto max-w-3xl rounded-ds-sm bg-ds-surface">
        <Link
          href={`/${slide.manufacturerSlug}/${slide.truckSlug}`}
          className="group relative block overflow-hidden rounded-[2px] bg-ds-surface-soft focus-visible:ring-2 focus-visible:ring-ds-accent focus-visible:ring-offset-2"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-ds-surface-soft">
            {slideshowMotion && slides.length > 1
              ? slides.map((layer, layerIndex) => (
                  <div
                    key={layer.asset?._ref ?? layerIndex}
                    className={dsCn(
                      'ds-slideshow-layer',
                      layerIndex === activeIndex && 'is-active',
                    )}
                  >
                    <SanityImage
                      image={layer}
                      alt=""
                      sizes="(max-width: 800px) 100vw, 720px"
                      fill
                      cropRatio={0.625}
                      priority={layerIndex === 0}
                      className="object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                ))
              : (
                <SanityImage
                  image={slide}
                  alt={truckStillAlt(slide.alt, slide)}
                  sizes="(max-width: 800px) 100vw, 720px"
                  fill
                  cropRatio={0.625}
                  priority={activeIndex === 0}
                  className="object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-[1.02]"
                />
              )}
            <div
              className="absolute inset-0 z-[2] bg-gradient-to-t from-ds-ink/85 via-ds-ink/25 to-transparent"
              aria-hidden
            />
            <span className="absolute bottom-0 left-0 right-0 z-[3] px-4 pb-5 pt-16 text-ds-surface md:px-6 md:pb-7">
              {slide.manufacturerName ? (
                <span className="mb-1 block text-ds-meta font-medium uppercase tracking-wide text-ds-surface/85">
                  {slide.manufacturerName}
                </span>
              ) : null}
              <span className="block text-[clamp(2rem,9vw,4.25rem)] font-bold leading-[0.95] tracking-tight drop-shadow-sm">
                {modelTitle(slide.manufacturerName, slide.truckTitle)}
              </span>
              {slide.yearRange?.trim() ? (
                <span className="mt-2 block font-ds-mono text-ds-meta text-ds-surface/80">{slide.yearRange.trim()}</span>
              ) : null}
            </span>
          </div>
        </Link>
        </div>
      ) : (
        <p className="text-ds-body text-ds-muted">No truck photos yet.</p>
      )}
      {status === 'ready' && slides.length > 0 ? (
        <div className="mt-4 flex justify-center">
          <Link
            id="make-it-a-game"
            href="/game"
            className={buttonClassName({ variant: 'secondary', className: 'inline-flex no-underline' })}
          >
            Make it a game
          </Link>
        </div>
      ) : null}
    </section>
  )
}

export default function HomeScreen({
  manufacturers,
  makerStatus,
  stills,
  stillStatus,
  trucks,
  catalogStatus,
  onRetry,
}: {
  manufacturers: HomeManufacturer[]
  makerStatus: 'ready' | 'error'
  stills: GameStill[]
  stillStatus: 'ready' | 'error'
  trucks: CatalogTruck[]
  catalogStatus: 'ready' | 'error'
  onRetry: () => Promise<void>
}) {
  const router = useRouter()
  const listId = useId()
  const searchRef = useRef<HTMLInputElement>(null)
  const [q, setQ] = useState('')
  const [suggestOpen, setSuggestOpen] = useState(false)
  const [activeSug, setActiveSug] = useState(0)
  const [retrying, setRetrying] = useState(false)
  const [slideIndex, setSlideIndex] = useState(0)
  const eligibleStills = useMemo(() => filterEligibleStills(stills), [stills])
  const [previewStills, setPreviewStills] = useState<GameStill[]>(() => filterEligibleStills(stills))

  const retry = useCallback(() => {
    setRetrying(true)
    void onRetry()
      .then(() => router.refresh())
      .catch(() => setRetrying(false))
  }, [onRetry, router])

  useEffect(() => {
    setRetrying(false)
  }, [manufacturers, makerStatus, stills, stillStatus, trucks, catalogStatus])

  useEffect(() => {
    setPreviewStills(randomShuffle(eligibleStills))
    setSlideIndex(0)
  }, [eligibleStills])

  const slideshowStills = previewStills
  const slideshowStatus = retrying ? 'loading' : stillStatus

  const [heroEnter, setHeroEnter] = useState(false)

  useEffect(() => {
    if (prefersReducedMotion()) return
    if (sessionStorage.getItem('cp-home-entered') === '1') return
    setHeroEnter(true)
    sessionStorage.setItem('cp-home-entered', '1')
  }, [])

  useEffect(() => {
    if (prefersReducedMotion() || slideshowStills.length < 2) return
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      setSlideIndex((current) => (current + 1) % slideshowStills.length)
    }, HOME_SLIDE_MS)
    return () => window.clearInterval(timer)
  }, [slideshowStills.length])

  const suggestions = useMemo(() => {
    if (catalogStatus !== 'ready' || !q.trim()) return []
    return searchSuggestions(trucks, q)
  }, [catalogStatus, q, trucks])

  const showSuggest = suggestOpen && q.trim().length > 0
  const browseHref = `/browse${filtersToQuery({ ...EMPTY_FILTERS, q })}`
  const quickChips = useMemo(() => (catalogStatus === 'ready' ? homeQuickChips(trucks) : []), [catalogStatus, trucks])
  const popular = useMemo(() => (catalogStatus === 'ready' ? popularCatalogTrucks(trucks) : []), [catalogStatus, trucks])
  const makerCounts = useMemo(() => makerTruckCounts(trucks), [trucks])
  const decadeChoices = useMemo(() => (catalogStatus === 'ready' ? filterChoices(trucks).decades : []), [catalogStatus, trucks])

  useEffect(() => {
    setActiveSug(0)
  }, [q])

  function runSearch(event?: { preventDefault: () => void }) {
    event?.preventDefault()
    searchRef.current?.blur()
    setSuggestOpen(false)
    router.push(browseHref)
  }

  function pickSuggestion(suggestion: SearchSuggestion) {
    searchRef.current?.blur()
    setSuggestOpen(false)
    router.push(suggestionHref(suggestion))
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
        runSearch(event)
      }
    }
  }

  const activeId = suggestions[activeSug] ? `${listId}-${suggestions[activeSug].id}` : undefined
  const brandStatus = retrying ? 'loading' : makerStatus
  const fieldStatus = retrying ? 'loading' : catalogStatus
  const photoStatus = slideshowStatus
  const shelfMakers = useMemo(
    () =>
      manufacturers.filter((m) => {
        const slug = m.slug?.current
        if (!slug) return false
        return (makerCounts.get(slug) ?? 0) > 0
      }),
    [makerCounts, manufacturers],
  )

  return (
    <main className="font-ds-sans text-ds-ink">
      <div className="mx-auto max-w-[1240px] px-4 pb-14 md:px-8 md:pb-16">
        <section
          className={dsCn(
            'relative isolate py-8 text-center before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:bg-gradient-to-b before:from-ds-surface-soft before:to-ds-surface before:content-[\'\'] md:py-14',
            heroEnter && 'ds-hero-enter',
          )}
        >
          <div className="ds-hero-step ds-hero-step--tape mb-4 flex min-h-6 justify-center">
            <TapeTag variant="kicker">
              {catalogStatus === 'ready' && trucks.length > 0
                ? `Field guide · ${trucks.length} trucks · ${makerCounts.size} makers`
                : 'Field guide'}
            </TapeTag>
          </div>
          <h1 className="ds-hero-step mx-auto max-w-[16ch] text-balance text-[clamp(2rem,7vw,3.75rem)] font-semibold leading-tight tracking-tight">
            Find any compact pickup sold in the U.S.
          </h1>
          <p className="ds-hero-step mx-auto mt-3 max-w-xl text-balance text-ds-body text-ds-muted md:text-lg">
            Specs, engines, photos and sources for every compact and mid-size truck, in one place.
          </p>

          <form
            role="search"
            action="/browse"
            className="ds-hero-step relative mx-auto mt-7 max-w-xl text-left"
            onSubmit={runSearch}
            onBlur={(event) => {
              const form = event.currentTarget
              const next = event.relatedTarget
              if (next instanceof Node && form.contains(next)) return
              window.setTimeout(() => {
                if (suggestionPressing()) return
                if (form.contains(document.activeElement)) return
                setSuggestOpen(false)
              }, 0)
            }}
          >
            <label htmlFor="home-q" className="sr-only">
              Search trucks
            </label>
            <div className="home-search-focus flex items-stretch gap-2 rounded-ds-md border-[1.5px] border-ds-line bg-ds-surface p-1.5 shadow-ds-card">
              <div className="relative min-w-0 flex-1">
                <SearchGlyph className="pointer-events-none absolute left-3 top-1/2 z-10 h-[18px] w-[18px] -translate-y-1/2 text-ds-muted" />
                <SearchBox
                  inputRef={searchRef}
                  id="home-q"
                  name="q"
                  listId={listId}
                  label="Search trucks"
                  placeholder="Hilux, 4x4, 22R"
                  autoComplete="off"
                  enterKeyHint="search"
                  value={q}
                  suggestionsOpen={showSuggest && fieldStatus === 'ready'}
                  activeDescendant={activeId}
                  className="[&_input]:min-h-11 [&_input]:border-0 [&_input]:pl-10 [&_input]:shadow-none [&_ul]:left-0 [&_ul]:right-0"
                  trailing={<SearchScanLink />}
                  onValueChange={setQ}
                  onSuggestionsOpenChange={setSuggestOpen}
                  onFocus={(event) => {
                    setSuggestOpen(true)
                    scrollMobileFindFieldToTop(event.currentTarget)
                  }}
                  onKeyDown={onInputKey}
                  suggestions={
                    showSuggest ? (
                      fieldStatus === 'loading' ? (
                        <li role="presentation" className="px-3 py-2 text-ds-body text-ds-muted">
                          Loading trucks…
                        </li>
                      ) : fieldStatus === 'error' ? (
                        <li role="presentation" className="px-3 py-2 text-ds-body text-ds-muted">
                          Could not load trucks.{' '}
                          <button type="button" className="text-ds-accent underline" onClick={retry}>
                            Retry
                          </button>
                        </li>
                      ) : suggestions.length === 0 ? (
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
              <Button type="submit" variant="primary" className="shrink-0 self-center">
                Search
              </Button>
            </div>
          </form>

          {quickChips.length > 0 ? (
            <h2 className="sr-only">Quick filters</h2>
          ) : null}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {quickChips.map((chip) => (
              <Chip key={chip.href} variant="default" count={chip.count} onClick={() => router.push(chip.href)}>
                {chip.label}
              </Chip>
            ))}
          </div>
        </section>

        <FeaturedSlideshow
          stills={slideshowStills}
          status={photoStatus}
          index={slideIndex}
          onRetry={retry}
        />

        {popular.length > 0 ? (
          <section className="mt-12 md:mt-14" aria-labelledby="popular-trucks-heading">
            <div className="mb-4 flex items-end justify-between gap-3">
              <h2 id="popular-trucks-heading" className="text-ds-h2 font-semibold tracking-tight">
                Popular trucks
              </h2>
              <Link href="/browse" className="st-link inline-flex min-h-11 shrink-0 items-center text-ds-body text-ds-muted hover:text-ds-ink">
                Browse all →
              </Link>
            </div>
            <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-4 md:gap-4">
              {popular.map((truck, index) => (
                <li key={truck.id}>
                  <CatalogTruckCard truck={truck} priority={index < 4} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {decadeChoices.length > 0 ? (
          <section className="mt-12 md:mt-14" aria-labelledby="decades-heading">
            <h2 id="decades-heading" className="mb-4 text-ds-h2 font-semibold tracking-tight">
              Browse by decade
            </h2>
            <div className="flex flex-wrap gap-2">
              {decadeChoices.map((decade) => {
                const href = `/browse${filtersToQuery({ ...EMPTY_FILTERS, decade: [String(decade)] })}`
                const count = trucks.filter((t) => t.decades.includes(decade)).length
                return (
                  <Chip key={decade} variant="default" count={count} onClick={() => router.push(href)}>
                    {decadeLabel(decade)}
                  </Chip>
                )
              })}
            </div>
          </section>
        ) : null}

        <section className="mt-12 md:mt-14" aria-labelledby="makers-heading">
          <div className="mb-4 flex items-end justify-between gap-3">
            <h2 id="makers-heading" className="text-ds-h2 font-semibold tracking-tight">
              Shop by maker
            </h2>
            <Link href="/browse" className="st-link inline-flex min-h-11 shrink-0 items-center text-ds-body text-ds-muted hover:text-ds-ink">
              All makers →
            </Link>
          </div>
          {brandStatus === 'error' ? (
            <Panel>
              <p className="text-ds-body text-ds-muted">Could not load makers.</p>
              <Button type="button" variant="secondary" className="mt-3" onClick={retry}>
                Retry
              </Button>
            </Panel>
          ) : brandStatus === 'loading' ? (
            <div className="flex gap-2 overflow-hidden">
              {Array.from({ length: 8 }, (_, index) => (
                <Skeleton key={index} className="h-[76px] w-[88px] shrink-0 rounded-ds-md md:h-[72px] md:min-w-0 md:flex-1" />
              ))}
            </div>
          ) : (
            <div className="relative -mx-4 md:mx-0">
              <div
                id="makers"
                className="flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pb-0.5 [scrollbar-width:none] md:gap-1.5 md:overflow-x-visible md:snap-none md:px-0 [&::-webkit-scrollbar]:hidden"
              >
                {shelfMakers.map((manufacturer) => {
                  const slug = manufacturer.slug?.current
                  if (!slug) return null
                  const count = makerCounts.get(slug) ?? 0
                  const hasLogo = Boolean(manufacturer.logo?.asset?._ref)
                  return (
                    <Link
                      key={manufacturer._id}
                      href={`/${slug}`}
                      className="st-card flex w-[88px] shrink-0 snap-start flex-col items-center justify-center gap-0.5 rounded-ds-md border border-ds-line bg-ds-surface px-1.5 py-2.5 text-center shadow-ds-card hover:border-ds-muted focus-visible:ring-2 focus-visible:ring-ds-accent focus-visible:ring-offset-2 md:min-w-0 md:flex-1 md:max-w-[7.5rem] md:px-2 md:py-2.5"
                    >
                      {hasLogo ? (
                        <SanityImage
                          image={manufacturer.logo!}
                          alt=""
                          sizes="80px"
                          width={120}
                          height={48}
                          eager
                          className="h-[26px] w-auto max-w-[64px] object-contain opacity-90 md:h-[28px] md:max-w-[68px]"
                        />
                      ) : (
                        <span className="line-clamp-2 text-ds-chip font-semibold leading-tight">{manufacturer.name}</span>
                      )}
                      <span className="text-ds-meta text-ds-muted">
                        {count} truck{count === 1 ? '' : 's'}
                      </span>
                    </Link>
                  )
                })}
              </div>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-ds-surface to-transparent md:hidden"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-ds-surface to-transparent md:hidden"
              />
            </div>
          )}
        </section>

        <Panel variant="soft" className="mt-12 flex flex-col gap-4 md:mt-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-ds-h2 font-semibold tracking-tight">Know the truck but not the name?</h2>
            <p className="mt-1 text-ds-body text-ds-muted">
              Take a photo and the scanner suggests the closest match in the catalog.
            </p>
          </div>
          <Link href="/scan" className={buttonClassName({ variant: 'primary', className: 'shrink-0 no-underline' })}>
            Scan a truck
          </Link>
        </Panel>
      </div>
    </main>
  )
}