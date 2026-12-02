import Link from 'next/link'
import SanityImage from '@/components/SanityImage'
import { Badge, Card } from '@/components/ui/ds-index'
import type { CatalogTruck } from '@/lib/catalog'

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
  return (
    <Link
      href={truck.href}
      className="group block h-full font-ds-sans text-ds-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-accent"
    >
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
              className="object-cover"
            />
          ) : (
            <span className="flex h-full items-center justify-center text-ds-meta text-ds-muted">No photo</span>
          )}
        </div>
        <div className="space-y-2 p-3 md:p-3.5">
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
          {truck.engines.length > 0 ? (
            <p className="hidden border-t border-ds-line pt-2.5 font-ds-mono text-ds-meta text-ds-muted md:flex md:justify-between">
              <span>
                {truck.engines.length} engine{truck.engines.length === 1 ? '' : 's'}
              </span>
            </p>
          ) : null}
        </div>
      </Card>
    </Link>
  )
}