import { CatalogPageHeader, CatalogPageShell } from '@/components/catalog/CatalogPageShell'
import { Skeleton } from '@/components/ui/ds-index'

export default function Loading() {
  return (
    <CatalogPageShell>
      <CatalogPageHeader kicker="Catalog" title="Browse trucks" />
      <Skeleton className="mb-4 h-11 w-full max-w-md rounded-ds-md" />
      <ul className="m-0 grid list-none grid-cols-2 gap-[var(--space-ds-card-gap)] p-0 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <li key={index}>
            <Skeleton className="aspect-[4/3] w-full rounded-ds-md" />
            <Skeleton className="mt-2 h-4 w-3/4 rounded-ds-sm" />
            <Skeleton className="mt-2 h-5 w-full rounded-ds-sm" />
          </li>
        ))}
      </ul>
    </CatalogPageShell>
  )
}