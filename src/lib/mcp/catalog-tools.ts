import {
  EMPTY_FILTERS,
  filterTrucks,
  type CatalogTruck,
  type TruckFilters,
} from '@/lib/catalog'
import { canonicalUrl } from '@/lib/metadata'
import { formatSourceLabel } from '@/lib/sourceLabel'
import { urlFor, type SanityImageValue } from '@/lib/sanityImage'
import { modelTitle } from '@/lib/makes'
import {
  cleanSources,
  compareTrucksByYear,
  displayEngines,
  specRows,
  type TruckSpecData,
} from '@/lib/truckDisplay'
import { summaryCardFacts } from '@/lib/truckSummaryFacts'
import type { ManufacturerRecord, ManufacturerTruckRecord } from '@/lib/getContent'
import type { TruckModel } from '@/lib/truckModel'

export type McpSearchInput = {
  query?: string
  maker?: string
  yearMin?: number
  yearMax?: number
  drive?: string
  engine?: string
  decade?: number
}

export type McpTruckListItem = {
  slug: string
  title: string
  maker: string
  makerSlug: string
  years: string
  url: string
}

export type McpSourceCitation = {
  url: string
  label: string
}

export type McpEngineRow = {
  name: string | null
  config: string | null
  displacement: string | null
  hp: number | null
  torque: string | null
  years: string | null
  notes: string | null
}

export type McpGetTruckResult = {
  slug: string
  title: string
  maker: string
  makerSlug: string
  url: string
  generation: string | null
  nameplate: string | null
  years: string | null
  productionStart: number | null
  productionEnd: number | null
  summaryFacts: Array<{ label: string; value: string }>
  specFacts: Array<{ label: string; value: string | string[] }>
  engines: McpEngineRow[]
  photos: Array<{ url: string; alt: string | null; caption: string | null }>
  sources: McpSourceCitation[]
}

export type McpCompareResult = {
  slugs: string[]
  labels: string[]
  rows: Array<{ label: string; values: Array<string | null> }>
  trucks: Array<{
    slug: string
    title: string
    maker: string
    url: string
    sources: McpSourceCitation[]
  }>
}

export type McpMakerTimelineEntry = {
  slug: string
  title: string
  years: string | null
  url: string
  productionStart: number | null
  productionEnd: number | null
}

export type McpMakerInfo = {
  slug: string
  name: string
  featured: boolean
}

function listItemFromCatalog(truck: CatalogTruck): McpTruckListItem {
  const slug = truck.href.split('/').filter(Boolean).pop() ?? ''
  return {
    slug,
    title: truck.title,
    maker: truck.maker,
    makerSlug: truck.makerSlug,
    years: truck.years,
    url: canonicalUrl(truck.href),
  }
}

function yearFilterPass(truck: CatalogTruck, yearMin?: number, yearMax?: number): boolean {
  if (yearMin != null) {
    const end = truck.end ?? truck.start
    if (end != null && end < yearMin) return false
  }
  if (yearMax != null) {
    const start = truck.start
    if (start != null && start > yearMax) return false
  }
  return true
}

export function searchTrucks(catalog: CatalogTruck[], input: McpSearchInput, limit = 40): {
  count: number
  trucks: McpTruckListItem[]
} {
  const filters: TruckFilters = {
    ...EMPTY_FILTERS,
    q: input.query?.trim() ?? '',
    maker: input.maker?.trim() ? [input.maker.trim().toLowerCase()] : [],
    drive: input.drive?.trim() ? [input.drive.trim()] : [],
    engine: input.engine?.trim() ? [input.engine.trim()] : [],
    decade: input.decade != null ? [String(input.decade)] : [],
  }
  const matched = filterTrucks(catalog, filters).filter((truck) =>
    yearFilterPass(truck, input.yearMin, input.yearMax),
  )
  const trucks = matched.slice(0, limit).map(listItemFromCatalog)
  return { count: trucks.length, trucks }
}

function formatSpecValue(value: string | string[]): string {
  return Array.isArray(value) ? value.join(' · ') : value
}

function sourcesFor(truck: TruckSpecData): McpSourceCitation[] {
  return cleanSources(truck.sources).map((url) => ({
    url,
    label: formatSourceLabel(url),
  }))
}

function photosFromContent(content: TruckModel['content']): McpGetTruckResult['photos'] {
  const photos: McpGetTruckResult['photos'] = []
  if (!Array.isArray(content)) return photos
  for (const block of content) {
    if (!block || typeof block !== 'object') continue
    const row = block as { _type?: string; asset?: { _ref?: string }; alt?: string | null; caption?: string | null }
    if (row._type !== 'image' || !row.asset?._ref) continue
    const image = block as SanityImageValue & { alt?: string | null; caption?: string | null }
    photos.push({
      url: urlFor(image).width(1600).auto('format').quality(75).url(),
      alt: image.alt ?? null,
      caption: image.caption ?? null,
    })
  }
  return photos
}

export function buildGetTruckResult(truck: TruckModel): McpGetTruckResult {
  const makerSlug = truck.manufacturer?.slug?.current ?? ''
  const slug = truck.slug?.current ?? ''
  const maker = truck.manufacturer?.name ?? ''
  const path = `/${makerSlug}/${slug}`
  const yearRange = truck.yearRange ?? null
  return {
    slug,
    title: modelTitle(maker, truck.title),
    maker,
    makerSlug,
    url: canonicalUrl(path),
    generation: truck.generation ?? null,
    nameplate: truck.nameplate ?? null,
    years: yearRange,
    productionStart: truck.productionStart ?? null,
    productionEnd: truck.productionEnd ?? null,
    summaryFacts: summaryCardFacts(truck, yearRange),
    specFacts: specRows(truck).map((row) => ({
      label: row.label,
      value: row.value,
    })),
    engines: displayEngines(truck.engines).map((engine) => ({
      name: engine.name ?? null,
      config: engine.config ?? null,
      displacement: engine.displacement ?? null,
      hp: typeof engine.hp === 'number' ? engine.hp : null,
      torque: engine.torque ?? null,
      years: engine.years ?? null,
      notes: engine.notes ?? null,
    })),
    photos: photosFromContent(truck.content),
    sources: sourcesFor(truck),
  }
}

export function compareTrucks(trucks: TruckModel[]): McpCompareResult {
  const built = trucks.map((truck) => buildGetTruckResult(truck))
  const labelSet = new Set<string>()
  for (const truck of built) {
    for (const fact of truck.summaryFacts) labelSet.add(fact.label)
    for (const row of truck.specFacts) labelSet.add(row.label)
  }
  const labels = [...labelSet]
  const valueFor = (truck: McpGetTruckResult, label: string): string | null => {
    const summary = truck.summaryFacts.find((f) => f.label === label)
    if (summary) return summary.value
    const spec = truck.specFacts.find((f) => f.label === label)
    if (!spec) return null
    return formatSpecValue(spec.value)
  }
  const rows = labels.map((label) => ({
    label,
    values: built.map((truck) => valueFor(truck, label)),
  }))
  return {
    slugs: built.map((t) => t.slug),
    labels,
    rows,
    trucks: built.map((t) => ({
      slug: t.slug,
      title: t.title,
      maker: t.maker,
      url: t.url,
      sources: t.sources,
    })),
  }
}

export function makerTimelineEntries(
  makerSlug: string,
  makerName: string,
  models: ManufacturerTruckRecord[],
): McpMakerTimelineEntry[] {
  const sorted = [...models].sort(compareTrucksByYear)
  return sorted.map((model) => {
    const slug = model.slug?.current ?? ''
    const mSlug = model.manufacturer?.slug?.current || makerSlug
    return {
      slug,
      title: modelTitle(model.manufacturer?.name ?? makerName, model.title ?? ''),
      years: model.yearRange ?? null,
      url: canonicalUrl(`/${mSlug}/${slug}`),
      productionStart: model.productionStart ?? null,
      productionEnd: model.productionEnd ?? null,
    }
  })
}

export function listMakersFromCatalog(catalog: CatalogTruck[]): McpMakerInfo[] {
  const makers = new Map<string, McpMakerInfo>()
  for (const truck of catalog) {
    if (!makers.has(truck.makerSlug)) {
      makers.set(truck.makerSlug, {
        slug: truck.makerSlug,
        name: truck.maker,
        featured: false,
      })
    }
  }
  return [...makers.values()].sort((a, b) => a.name.localeCompare(b.name))
}

export function listMakersFromManufacturers(
  rows: Array<{ name: string; slug: { current: string }; featured?: boolean | null }>,
): McpMakerInfo[] {
  return rows
    .map((row) => ({
      slug: row.slug.current,
      name: row.name,
      featured: Boolean(row.featured),
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export type MakerTimelineMaker = Pick<ManufacturerRecord, 'name' | 'slug'>