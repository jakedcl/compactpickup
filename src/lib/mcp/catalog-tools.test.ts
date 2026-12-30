import assert from 'node:assert/strict'
import test from 'node:test'
import type { CatalogTruck } from '@/lib/catalog'
import {
  buildGetTruckResult,
  compareTrucks,
  makerTimelineEntries,
  searchTrucks,
} from '@/lib/mcp/catalog-tools'
import type { TruckModel } from '@/lib/truckModel'

function sampleCatalog(): CatalogTruck[] {
  const base = {
    id: 'a',
    href: '/toyota/hilux',
    maker: 'Toyota',
    makerSlug: 'toyota',
    years: '1979–1995',
    decades: [1970, 1980, 1990],
    drives: ['RWD', '4WD'],
    engines: ['I4'],
    markets: ['US'],
    gears: ['Manual'],
    start: 1979,
    end: 1995,
    rank: {
      title: 'hilux',
      maker: 'toyota',
      years: '1979 1995',
      engine: 'i4',
      drive: 'rwd 4wd',
      body: 'pickup',
      names: 'hilux',
      notes: 'compact',
    },
    image: null,
    alt: 'Hilux',
  }
  const ford: CatalogTruck = {
    ...base,
    id: 'b',
    title: 'Ford Ranger',
    href: '/ford/ranger',
    maker: 'Ford',
    makerSlug: 'ford',
    years: '1983–2011',
    drives: ['RWD'],
    engines: ['V6'],
    start: 1983,
    end: 2011,
    decades: [1980, 1990, 2000, 2010],
    rank: { ...base.rank, title: 'ranger', maker: 'ford', engine: 'v6', names: 'ranger' },
    alt: 'Ranger',
  }
  return [{ ...base, title: 'Toyota Hilux' }, ford]
}

test('search_trucks returns list items with url and slug', () => {
  const result = searchTrucks(sampleCatalog(), { query: 'hilux' })
  assert.equal(result.count, 1)
  assert.equal(result.trucks[0]?.slug, 'hilux')
  assert.match(result.trucks[0]?.url ?? '', /\/toyota\/hilux$/)
})

test('search_trucks respects maker and year filters', () => {
  const result = searchTrucks(sampleCatalog(), { maker: 'ford', yearMin: 2000 })
  assert.equal(result.count, 1)
  assert.equal(result.trucks[0]?.makerSlug, 'ford')
})

test('buildGetTruckResult includes sources with labels', () => {
  const truck = {
    _id: 'x',
    title: 'Brat',
    slug: { current: 'subaru-brat' },
    yearRange: '1978–1987',
    manufacturer: { name: 'Subaru', slug: { current: 'subaru' } },
    sources: ['https://en.wikipedia.org/wiki/Subaru_BRAT'],
    engines: [],
    content: [],
  } as TruckModel
  const out = buildGetTruckResult(truck)
  assert.equal(out.slug, 'subaru-brat')
  assert.equal(out.sources.length, 1)
  assert.ok(out.sources[0]?.label.length > 0)
  assert.match(out.url, /\/subaru\/subaru-brat$/)
})

test('compareTrucks aligns spec rows across trucks', () => {
  const a = {
    _id: '1',
    title: 'A',
    slug: { current: 'a-truck' },
    manufacturer: { name: 'Make', slug: { current: 'make' } },
    drivetrains: ['RWD'],
    sources: [],
    engines: [],
  } as TruckModel
  const b = {
    ...a,
    _id: '2',
    title: 'B',
    slug: { current: 'b-truck' },
    drivetrains: ['4WD'],
  } as TruckModel
  const out = compareTrucks([a, b])
  assert.deepEqual(out.slugs, ['a-truck', 'b-truck'])
  const driveRow = out.rows.find((row) => row.label === 'Drivetrain')
  assert.ok(driveRow)
  assert.equal(driveRow.values[0], 'RWD')
  assert.equal(driveRow.values[1], '4WD')
})

test('makerTimelineEntries sorts by production year', () => {
  const entries = makerTimelineEntries(
    'toyota',
    'Toyota',
    [
      {
        _id: '2',
        title: 'T100',
        slug: { current: 't100' },
        productionStart: 1993,
        manufacturer: { name: 'Toyota', slug: { current: 'toyota' } },
      },
      {
        _id: '1',
        title: 'Hilux',
        slug: { current: 'hilux' },
        productionStart: 1979,
        manufacturer: { name: 'Toyota', slug: { current: 'toyota' } },
      },
    ],
  )
  assert.equal(entries[0]?.slug, 'hilux')
  assert.equal(entries[1]?.slug, 't100')
})