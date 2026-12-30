import { z } from 'zod'
import type { McpServer } from '@modelcontextprotocol/server'
import { getCatalog } from '@/lib/getCatalog'
import { getManufacturerBySlug, getTrucksForManufacturer, getTruckBySlug } from '@/lib/getContent'
import {
  buildGetTruckResult,
  compareTrucks,
  listMakersFromCatalog,
  makerTimelineEntries,
  searchTrucks,
} from '@/lib/mcp/catalog-tools'

const readOnly = { annotations: { readOnlyHint: true } } as const

const searchSchema = z.object({
  query: z.string().optional().describe('Free-text search (same ranking as Browse)'),
  maker: z.string().optional().describe('Manufacturer slug, e.g. toyota'),
  yearMin: z.number().int().min(1930).max(2100).optional(),
  yearMax: z.number().int().min(1930).max(2100).optional(),
  drive: z.string().optional().describe('Drivetrain family: RWD, 4WD, AWD, FWD'),
  engine: z.string().optional().describe('Engine family: I4, V6, Diesel, Rotary, …'),
  decade: z.number().int().optional().describe('Production decade start year, e.g. 1980 for 1980s'),
  limit: z.number().int().min(1).max(40).optional(),
})

const slugSchema = z.object({
  slug: z.string().min(1).describe('Truck model slug (slug.current in Sanity)'),
})

const compareSchema = z.object({
  slugs: z
    .array(z.string().min(1))
    .min(2)
    .max(4)
    .describe('Two to four truck slugs to compare'),
})

const makerSchema = z.object({
  maker: z.string().min(1).describe('Manufacturer slug'),
})

function textResult(data: unknown) {
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
  }
}

function toolError(message: string) {
  return {
    content: [{ type: 'text' as const, text: message }],
    isError: true as const,
  }
}

export function registerCompactPickupMcpTools(server: McpServer): void {
  server.registerTool(
    'search_trucks',
    {
      title: 'Search trucks',
      description:
        'Search the compact pickup catalog by text and optional filters. Returns slugs, years, maker, and canonical URLs.',
      inputSchema: searchSchema,
      ...readOnly,
    },
    async (input) => {
      const catalog = await getCatalog()
      const data = searchTrucks(catalog, input, input.limit ?? 40)
      return textResult(data)
    },
  )

  server.registerTool(
    'get_truck',
    {
      title: 'Get truck',
      description:
        'Full spec facts, engines, years/generation, photo URLs, and source citations for one model by slug.',
      inputSchema: slugSchema,
      ...readOnly,
    },
    async ({ slug }) => {
      const truck = await getTruckBySlug(slug)
      if (!truck) return toolError(`No truck found for slug "${slug}".`)
      return textResult(buildGetTruckResult(truck))
    },
  )

  server.registerTool(
    'compare_trucks',
    {
      title: 'Compare trucks',
      description: 'Side-by-side spec facts and sources for two to four models.',
      inputSchema: compareSchema,
      ...readOnly,
    },
    async ({ slugs }) => {
      const trucks = await Promise.all(slugs.map((slug) => getTruckBySlug(slug)))
      const missing = slugs.filter((_, index) => !trucks[index])
      if (missing.length) {
        return toolError(`Unknown slug(s): ${missing.join(', ')}`)
      }
      return textResult(compareTrucks(trucks as NonNullable<(typeof trucks)[number]>[]))
    },
  )

  server.registerTool(
    'maker_timeline',
    {
      title: 'Maker timeline',
      description: 'Models for one manufacturer in production-year order (maker page order).',
      inputSchema: makerSchema,
      ...readOnly,
    },
    async ({ maker }) => {
      const manufacturer = await getManufacturerBySlug(maker)
      if (!manufacturer) return toolError(`No manufacturer found for slug "${maker}".`)
      const models = await getTrucksForManufacturer(manufacturer)
      const data = {
        maker: manufacturer.name,
        makerSlug: manufacturer.slug.current,
        models: makerTimelineEntries(manufacturer.slug.current, manufacturer.name, models),
      }
      return textResult(data)
    },
  )

  server.registerTool(
    'list_makers',
    {
      title: 'List makers',
      description: 'All manufacturers that appear in the public catalog.',
      inputSchema: z.object({}),
      ...readOnly,
    },
    async () => {
      const catalog = await getCatalog()
      return textResult({ makers: listMakersFromCatalog(catalog) })
    },
  )
}