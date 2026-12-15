import Link from 'next/link'
import SanityImage from '@/components/SanityImage'
import { Badge, Card, DataSticker, TapeTag, type TapeShape } from '@/components/ui/ds-index'
import { cardSticker, tapeYears } from '@/lib/shopTape'
import type { CatalogTruck } from '@/lib/catalog'

const TAPE_SHAPES: TapeShape[] = ['a', 'b', 'c']

function hashId(id: string): number {
  let h = 0
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

const CARD_SIZES = '(max-width: 640px) 46vw, 280px'

export function CatalogTruckCard({
  truck,
  priority,
  featured,
}: {
  truck: CatalogTruck
  priority?: boolean
  featured?: boolean
}) {
  // Every card shows its own year tape and Turbo sticker when its data has them (no caps).
  const tape = tapeYears(truck)
  const sticker = cardSticker({ rank: truck.rank })
  const tapeShape = TAPE_SHAPES[hashId(truck.id) % 3]
  return (
    <Link
      href={truck.href}
      className="st-card group relative block h-full font-ds-sans text-ds-ink focus-visible:ring-2 focus-visible:ring-ds-accent focus-visible:ring-offset-2"
    >
      {tape ? (
        <TapeTag variant="corner" shape={tapeShape} hidden>
          {tape}
        </TapeTag>
      ) : null}
      {sticker ? <DataSticker>{sticker}</DataSticker> : null}
      <Card padding="none" elevation="card" className="h-full motion-safe:transition-shadow group-hover:shadow-ds-pop">
        <div className="relative aspect-[4/3] overflow-hidden bg-ds-surface-soft">
          {featured ? (
            <Badge tone="neutral" className="absolute left-2 top-2 z-[1] bg-ds-surface/90 backdrop-blur-sm">
              Featured
            </Badge>
          ) : null}
          {truck.image ? (
            <SanityImage
              image={truck.image}
              alt={truck.alt}
              sizes={CARD_SIZES}
              fill
              cropRatio={0.75}
              priority={priority}
              className="st-card-photo object-cover"
            />
          ) : (
            <span className="flex h-full items-center justify-center text-ds-meta text-ds-muted">No photo</span>
          )}
        </div>
        <div className="space-y-2 p-3.5 md:p-4">
          <p className="text-ds-meta text-ds-muted">
            {truck.maker}
            {truck.years ? ` · ${truck.years}` : ''}
          </p>
          <h3 className="text-ds-h3 font-semibold leading-snug tracking-tight">{truck.title}</h3>
          {truck.drives.length > 0 || truck.engines.length > 0 ? (
            <ul className="flex flex-wrap gap-1" aria-label="Highlights">
              {truck.drives.map((drive) => (
                <li key={drive}>
                  <Badge tone="neutral" className="border-0 bg-ds-surface-soft font-ds-sans normal-case">
                    {drive}
                  </Badge>
                </li>
              ))}
              {truck.engines.length > 0 ? (
                <li>
                  <Badge tone="neutral" className="border-0 bg-ds-surface-soft font-ds-sans normal-case">
                    {truck.engines.join(' · ')}
                  </Badge>
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
      </Card>
    </Link>
  )
}