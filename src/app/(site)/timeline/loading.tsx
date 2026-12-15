import { CatalogPageHeader, CatalogPageShell } from '@/components/catalog/CatalogPageShell'
import { Skeleton } from '@/components/ui/ds-index'

export default function Loading() {
  return (
    <CatalogPageShell>
      <CatalogPageHeader kicker="Catalog" title="Timeline" />
      <Skeleton className="mb-4 h-7 w-32 rounded-ds-sm" />
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <li key={index}>
            <Skeleton className="aspect-[4/3] w-full rounded-ds-md" />
          </li>
        ))}
      </ul>
    </CatalogPageShell>
  )
}