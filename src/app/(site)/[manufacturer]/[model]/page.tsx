import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import TruckDetail from '@/components/truck/TruckDetail'
import type { RelatedCatalogEntry } from '@/components/truck/types'
import { CatalogPageHeader, CatalogPageShell } from '@/components/catalog/CatalogPageShell'
import { getCatalog } from '@/lib/getCatalog'
import { getTruckBySlug, getTruckParams } from '@/lib/getContent'
import { displayModelTitle } from '@/lib/makes'
import { extractContentImages } from '@/lib/contentSections'
import { buildShareMetadata, sanityOgImageUrl } from '@/lib/metadata'
import { cleanText, linkHref, visibleLinks } from '@/lib/truckDisplay'
import type { TruckModel } from '@/lib/truckModel'
import { dsCn } from '@/components/ui/ds-cn'
import { dsFocusRing, dsTouchMin } from '@/components/ui/ds-focus'

export const revalidate = 3600

type Props = {
  params: Promise<{ manufacturer: string; model: string }>
}

export async function generateStaticParams() {
  try {
    return await getTruckParams()
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { manufacturer: manufacturerSlug, model } = await params
  try {
    const truck = await getTruckBySlug(model)
    if (!truck) {
      return {
        title: 'Truck not found · Compact Pickup',
        description: 'That page is not in the catalog.',
      }
    }
    const description = cleanText(truck.summary)
    const title = `${displayModelTitle(truck.manufacturer?.name, truck.title)} · Compact Pickup`
    const slug = truck.manufacturer?.slug?.current ?? manufacturerSlug
    const hero = extractContentImages(truck.content)[0]
    const imageUrl = hero ? sanityOgImageUrl(hero) : null
    return buildShareMetadata({
      title,
      description,
      path: `/${slug}/${model}`,
      imageUrl,
    })
  } catch {
    return {}
  }
}

function truckLoadError() {
  return (
    <CatalogPageShell narrow>
      <CatalogPageHeader kicker="Error" title="Could not load this truck" />
      <Link
        href="/"
        className={dsCn(
          'inline-flex min-h-11 items-center rounded-ds-md border border-ds-line bg-ds-surface px-4 text-ds-body font-medium text-ds-ink hover:bg-ds-surface-soft',
          dsFocusRing,
          dsTouchMin,
        )}
      >
        Home
      </Link>
    </CatalogPageShell>
  )
}

function relatedCatalogMap(
  truck: TruckModel,
  catalog: Awaited<ReturnType<typeof getCatalog>>,
): Record<string, RelatedCatalogEntry | undefined> {
  const hrefs = new Set<string>()
  for (const link of [
    ...visibleLinks([truck.predecessor]),
    ...visibleLinks([truck.successor]),
    ...visibleLinks(truck.siblings),
  ]) {
    const href = linkHref(link)
    if (href) hrefs.add(href)
  }
  const map: Record<string, RelatedCatalogEntry | undefined> = {}
  for (const entry of catalog) {
    if (hrefs.has(entry.href)) {
      map[entry.href] = {
        href: entry.href,
        image: entry.image,
        alt: entry.alt,
        years: entry.years,
      }
    }
  }
  return map
}

export default async function TruckModelPage({ params }: Props) {
  const { manufacturer: manufacturerSlug, model } = await params

  let truck
  try {
    truck = await getTruckBySlug(model)
  } catch {
    return truckLoadError()
  }
  if (!truck) notFound()

  const canonical = truck.manufacturer?.slug?.current
  if (canonical && manufacturerSlug !== canonical) redirect(`/${canonical}/${model}`)

  const catalog = await getCatalog()
  const relatedCatalog = relatedCatalogMap(truck, catalog)

  return (
    <TruckDetail
      truckModel={truck}
      manufacturerSlug={canonical ?? manufacturerSlug}
      relatedCatalog={relatedCatalog}
    />
  )
}