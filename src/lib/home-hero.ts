import { filtersToQuery, filterTrucks, type CatalogTruck } from '@/lib/catalog'

export function catalogYearSpan(trucks: CatalogTruck[]): { min: number | null; max: number | null } {
  const starts = trucks.map((t) => t.start).filter((y): y is number => typeof y === 'number')
  const ends = trucks.map((t) => t.end ?? t.start).filter((y): y is number => typeof y === 'number')
  if (!starts.length) return { min: null, max: null }
  return { min: Math.min(...starts), max: Math.max(...ends) }
}

export function makerTruckCounts(trucks: CatalogTruck[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const truck of trucks) {
    counts.set(truck.makerSlug, (counts.get(truck.makerSlug) ?? 0) + 1)
  }
  return counts
}

export type HomeQuickChip = { label: string; href: string; count: number }

/** Shortcut filters for the home hero (real counts from the catalog). */
export function homeQuickChips(trucks: CatalogTruck[], limit = 6): HomeQuickChip[] {
  if (!trucks.length) return []

  const chips: HomeQuickChip[] = []
  const fourWd = filterTrucks(trucks, {
    q: '',
    maker: [],
    decade: [],
    drive: ['4WD'],
    engine: [],
    market: [],
    gear: [],
  }).length
  if (fourWd > 0) {
    chips.push({
      label: '4WD',
      href: `/browse${filtersToQuery({ q: '', maker: [], decade: [], drive: ['4WD'], engine: [], market: [], gear: [] })}`,
      count: fourWd,
    })
  }

  const decades = [1980, 1970, 1990, 1960]
  for (const decade of decades) {
    const count = filterTrucks(trucks, {
      q: '',
      maker: [],
      decade: [String(decade)],
      drive: [],
      engine: [],
      market: [],
      gear: [],
    }).length
    if (count > 0) {
      chips.push({
        label: `${decade}s`,
        href: `/browse${filtersToQuery({ q: '', maker: [], decade: [String(decade)], drive: [], engine: [], market: [], gear: [] })}`,
        count,
      })
    }
  }

  const byMaker = new Map<string, { slug: string; name: string; count: number }>()
  for (const truck of trucks) {
    const row = byMaker.get(truck.makerSlug) ?? { slug: truck.makerSlug, name: truck.maker, count: 0 }
    row.count += 1
    byMaker.set(truck.makerSlug, row)
  }
  const topMakers = [...byMaker.values()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 3)

  for (const maker of topMakers) {
    chips.push({
      label: maker.name,
      href: `/browse${filtersToQuery({ q: '', maker: [maker.slug], decade: [], drive: [], engine: [], market: [], gear: [] })}`,
      count: maker.count,
    })
  }

  return chips.slice(0, limit)
}

export function popularCatalogTrucks(trucks: CatalogTruck[], limit = 8): CatalogTruck[] {
  return trucks.filter((truck) => truck.image?.asset?._ref).slice(0, limit)
}