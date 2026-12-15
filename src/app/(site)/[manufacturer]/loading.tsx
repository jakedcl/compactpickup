import { CatalogPageHeader, CatalogPageShell } from '@/components/catalog/CatalogPageShell'
import { Skeleton } from '@/components/ui/ds-index'

export default function Loading() {
  return (
    <CatalogPageShell>
      <CatalogPageHeader kicker="Manufacturer" title="Loading maker" />
      <Skeleton className="mb-8 h-32 w-full rounded-ds-lg" />
      <Skeleton className="mb-4 h-7 w-24 rounded-ds-sm" />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <li key={index}>
            <Skeleton className="h-24 w-full rounded-ds-md" />
          </li>
        ))}
      </ul>
    </CatalogPageShell>
  )
}