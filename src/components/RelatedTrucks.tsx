import Image from 'next/image'
import Link from 'next/link'
import SanityImage from '@/components/SanityImage'
import { dsCn } from '@/components/ui/ds-cn'
import { dsFocusRing } from '@/components/ui/ds-focus'
import type { RelatedCatalogEntry } from '@/components/truck/types'
import {
  cleanText,
  linkHref,
  linkLabel,
  visibleLinks,
  type TruckLink,
  type TruckSpecData,
} from '@/lib/truckDisplay'

function relatedRelationTitle(link: NonNullable<TruckLink>, fallback: string): string {
  return cleanText(link.relation) || fallback
}

function RelatedCard({
  link,
  fallbackTitle,
  catalogEntry,
}: {
  link: NonNullable<TruckLink>
  fallbackTitle: string
  catalogEntry?: RelatedCatalogEntry
}) {
  const label = linkLabel(link)
  if (!label) return null
  const href = linkHref(link)
  const relation = relatedRelationTitle(link, fallbackTitle)
  const body = (
    <>
      <div className="relative h-[4.5rem] w-[5.5rem] shrink-0 overflow-hidden rounded-ds-md bg-ds-surface-soft">
        {catalogEntry?.image?.asset?._ref ? (
          <SanityImage
            image={catalogEntry.image}
            alt={catalogEntry.alt || label}
            sizes="88px"
            fill
            cropRatio={4 / 3}
            className="object-cover"
          />
        ) : (
          <Image src="/truck-icon.png" alt="" width={40} height={40} className="m-auto opacity-40" unoptimized />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-ds-meta text-ds-muted">{relation}</p>
        <p className="font-ds-sans text-ds-body font-semibold text-ds-ink">{label}</p>
        {catalogEntry?.years ? (
          <p className="text-ds-meta text-ds-muted">{catalogEntry.years}</p>
        ) : null}
      </div>
    </>
  )

  const className = dsCn(
    'flex min-h-11 w-full items-center gap-3 rounded-ds-md border border-ds-line bg-ds-surface p-2.5 text-left shadow-ds-card hover:bg-ds-surface-soft',
    dsFocusRing,
  )

  if (href) {
    return (
      <Link href={href} className={className}>
        {body}
      </Link>
    )
  }

  return <div className={className}>{body}</div>
}

function collectRelated(truck: TruckSpecData): Array<{ link: NonNullable<TruckLink>; title: string }> {
  const items: Array<{ link: NonNullable<TruckLink>; title: string }> = []
  for (const link of visibleLinks([truck.predecessor])) {
    items.push({ link, title: 'Predecessor' })
  }
  for (const link of visibleLinks([truck.successor])) {
    items.push({ link, title: 'Successor' })
  }
  for (const link of visibleLinks(truck.siblings)) {
    items.push({ link, title: 'Also from the era' })
  }
  return items
}

export default function RelatedTrucks({
  truck,
  relatedCatalog,
}: {
  truck: TruckSpecData
  relatedCatalog?: Record<string, RelatedCatalogEntry | undefined>
}) {
  const items = collectRelated(truck)
  if (!items.length) return null

  return (
    <section className="space-y-3">
      <h2 className="font-ds-sans text-ds-h2 font-semibold tracking-tight text-ds-ink">Related trucks</h2>
      <div className="grid gap-2.5">
        {items.map(({ link, title }, index) => {
          const href = linkHref(link)
          const entry = href ? relatedCatalog?.[href] : undefined
          return (
            <RelatedCard
              key={link._key || `${title}-${index}`}
              link={link}
              fallbackTitle={title}
              catalogEntry={entry}
            />
          )
        })}
      </div>
    </section>
  )
}